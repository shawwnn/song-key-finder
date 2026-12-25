begin;

-- Keep deleted weeks and their audit records available to administrators.
alter table public.setlists
  add column deleted_at timestamptz,
  add column deleted_by uuid references auth.users(id);
alter table public.setlist_changes
  add column section text check (section in ('praise', 'worship')),
  add column position smallint check (position in (1, 2));
alter table public.setlist_changes drop constraint setlist_changes_changed_field_check;
alter table public.setlist_changes add constraint setlist_changes_changed_field_check
  check (changed_field in ('song', 'singer', 'key', 'youtube_url', 'order', 'service_date', 'setlist'));

-- Older corrections may have a slot reference. Preserve their available context.
update public.setlist_changes c
set section = i.section,
    position = case when c.changed_field = 'singer' then null else i.position end
from public.setlist_items i where i.id = c.setlist_item_id;
create index setlist_changes_field_week_idx
  on public.setlist_changes (setlist_id, changed_field, section, position, changed_at desc);

-- Writes go through the authenticated application server. Old direct write paths
-- and correction functions must not allow callers to bypass the audit.
grant select on public.setlists, public.setlist_items, public.songs, public.setlist_roster_members to service_role;
revoke insert, update, delete on public.setlists, public.setlist_items, public.setlist_changes
  from public, anon, authenticated;
revoke select on public.setlist_changes from public, anon, authenticated;
revoke execute on function public.admin_apply_setlist_item_correction(
  uuid, text, smallint, text, text, text, text
) from public, anon, authenticated;
revoke execute on function public.admin_apply_setlist_identity_correction(
  uuid, text, smallint, text, text, text, uuid, text
) from public, anon, authenticated;
revoke execute on function public.admin_assign_setlist_leaders(uuid, uuid, uuid)
  from public, anon, authenticated;

create or replace function public.edit_shared_setlist(
  p_actor uuid, p_setlist_id uuid, p_field text, p_section text,
  p_position smallint, p_value text, p_expected text, p_confirmed boolean
) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  v_list public.setlists;
  v_item public.setlist_items;
  v_other public.setlist_items;
  v_first public.setlist_items;
  v_second public.setlist_items;
  v_old text;
  v_previous text;
  v_next text := p_value;
  v_song_id uuid;
  v_changes jsonb := '[]'::jsonb;
  v_change jsonb;
  v_count integer;
  v_week_start timestamptz;
  v_before jsonb;
  v_after jsonb;
  v_first_value jsonb;
  v_second_value jsonb;
  v_is_admin boolean;
  v_today date := (now() at time zone 'Asia/Manila')::date;
begin
  if p_actor is null or not exists (select 1 from auth.users where id = p_actor) then
    raise exception using errcode = '42501', message = 'Invalid actor';
  end if;
  select * into v_list from public.setlists where id = p_setlist_id for update;
  if not found or v_list.deleted_at is not null then
    return jsonb_build_object('status', 'conflict');
  end if;
  if p_field is null or p_field not in ('song','singer','key','youtube_url','order','service_date','setlist') then
    raise exception using errcode = '22023', message = 'Invalid field';
  end if;
  if p_field in ('song','key','youtube_url') and
     (p_section is null or p_section not in ('praise','worship') or p_position is null or p_position not in (1,2)) then
    raise exception using errcode = '22023', message = 'Invalid slot';
  end if;
  if p_field in ('singer','order') and
     (p_section is null or p_section not in ('praise','worship') or p_position is not null) then
    raise exception using errcode = '22023', message = 'Invalid section';
  end if;
  if p_field in ('service_date','setlist') and (p_section is not null or p_position is not null) then
    raise exception using errcode = '22023', message = 'Invalid week';
  end if;

  if p_field in ('song','key','youtube_url') then
    select * into v_item from public.setlist_items
      where setlist_id = p_setlist_id and section = p_section and position = p_position;
  end if;

  if p_field = 'song' then
    select title into v_old from public.songs where id = v_item.song_id;
    v_previous := v_old;
    if p_value is not null then
      v_next := btrim(p_value);
      if char_length(v_next) not between 1 and 200 then raise exception using errcode = '22023', message = 'Invalid song'; end if;
    end if;
  elsif p_field = 'key' then
    v_old := v_item.service_key; v_previous := v_old;
    if p_value is not null and (char_length(p_value) not between 1 and 12 or v_item.id is null) then
      raise exception using errcode = '22023', message = 'Invalid key or empty slot';
    end if;
  elsif p_field = 'youtube_url' then
    v_old := v_item.youtube_url; v_previous := v_old;
    if p_value is not null and (char_length(p_value) > 2048 or
      p_value !~ '^https://((www|m|music)\.)?youtube\.com/|^https://youtu\.be/' or v_item.id is null) then
      raise exception using errcode = '22023', message = 'Invalid link or empty slot';
    end if;
  elsif p_field = 'singer' then
    v_old := case when p_section = 'praise' then coalesce(v_list.praise_leader_member_id, v_list.praise_leader_id)::text
                  else coalesce(v_list.worship_leader_member_id, v_list.worship_leader_id)::text end;
    select display_name into v_previous from public.setlist_roster_members where id::text = v_old;
    if v_previous is null then
      select coalesce(raw_user_meta_data->>'full_name', email, id::text) into v_previous from auth.users where id::text = v_old;
    end if;
    if p_value is not null then
      select display_name into v_next from public.setlist_roster_members
        where id::text = p_value and team_id = v_list.team_id;
      if not found then raise exception using errcode = '22023', message = 'Invalid leader'; end if;
    end if;
  elsif p_field = 'service_date' then
    v_old := v_list.service_date::text; v_previous := v_old;
    if p_value is null or p_value !~ '^\d{4}-\d{2}-\d{2}$' then
      raise exception using errcode = '22023', message = 'Invalid date';
    end if;
    if exists (select 1 from public.setlists where team_id = v_list.team_id
      and service_date = p_value::date and id <> p_setlist_id and deleted_at is null) then
      raise exception using errcode = '22023', message = 'Date already used';
    end if;
  elsif p_field = 'setlist' then
    select exists (select 1 from public.saved_song_admins where user_id = p_actor and role::text = 'admin' and revoked_at is null)
      into v_is_admin;
    if not v_is_admin then raise exception using errcode = '42501', message = 'Admin required'; end if;
    v_old := 'active'; v_previous := v_old; v_next := 'deleted';
  elsif p_field = 'order' then
    select * into v_first from public.setlist_items where setlist_id = p_setlist_id and section = p_section and position = 1;
    select * into v_second from public.setlist_items where setlist_id = p_setlist_id and section = p_section and position = 2;
    if v_first.id is null and v_second.id is null then return jsonb_build_object('status','unchanged'); end if;
    select jsonb_build_object('song', s.title, 'key', v_first.service_key, 'youtube_url', v_first.youtube_url)
      into v_first_value from public.songs s where s.id = v_first.song_id;
    select jsonb_build_object('song', s.title, 'key', v_second.service_key, 'youtube_url', v_second.youtube_url)
      into v_second_value from public.songs s where s.id = v_second.song_id;
    v_before := jsonb_build_array(v_first_value, v_second_value);
    v_after := jsonb_build_array(v_second_value, v_first_value);
    if p_expected is null or v_before is distinct from p_expected::jsonb then
      return jsonb_build_object('status','conflict');
    end if;
    if v_before is not distinct from v_after then return jsonb_build_object('status','unchanged'); end if;
    v_previous := v_before::text; v_next := v_after::text;
  end if;

  if p_field not in ('order','setlist') and v_old is distinct from p_expected then
    return jsonb_build_object('status','conflict');
  end if;
  if p_field not in ('order','setlist') and v_old is not distinct from p_value then
    return jsonb_build_object('status','unchanged');
  end if;
  if p_field = 'song' and v_old is not distinct from v_next then
    return jsonb_build_object('status','unchanged');
  end if;

  v_changes := v_changes || jsonb_build_array(jsonb_build_object(
    'field', p_field, 'previous', v_previous, 'next', v_next));
  -- Clearing a song also clears its associated details, with separate audit entries.
  if p_field = 'song' and v_next is null and v_item.id is not null then
    if v_item.service_key is not null then
      v_changes := v_changes || jsonb_build_array(jsonb_build_object('field','key','previous',v_item.service_key,'next',null));
    end if;
    if v_item.youtube_url is not null then
      v_changes := v_changes || jsonb_build_array(jsonb_build_object('field','youtube_url','previous',v_item.youtube_url,'next',null));
    end if;
  end if;

  v_week_start := date_trunc('week', now() at time zone 'Asia/Manila') at time zone 'Asia/Manila';
  for v_change in select * from jsonb_array_elements(v_changes) loop
    select count(*) into v_count from public.setlist_changes c
      where c.setlist_id = p_setlist_id and c.changed_field = v_change->>'field'
        and c.section is not distinct from p_section and c.position is not distinct from p_position
        and c.changed_at >= v_week_start and c.changed_at < v_week_start + interval '7 days';
    if v_count >= 3 and not coalesce(p_confirmed, false) then
      return jsonb_build_object('status','confirmation_required','count',v_count,'field',v_change->>'field');
    end if;
  end loop;

  if p_field = 'song' then
    if v_next is null then
      delete from public.setlist_items where id = v_item.id;
    else
      select id into v_song_id from public.songs where title = v_next order by id limit 1;
      if v_song_id is null then insert into public.songs(title) values (v_next) returning id into v_song_id; end if;
      if v_item.id is null then
        insert into public.setlist_items(setlist_id, section, position, song_id, entered_by)
          values (p_setlist_id, p_section, p_position, v_song_id, p_actor);
      else
        update public.setlist_items set song_id = v_song_id where id = v_item.id;
      end if;
    end if;
  elsif p_field = 'key' then
    update public.setlist_items set service_key = p_value where id = v_item.id;
  elsif p_field = 'youtube_url' then
    update public.setlist_items set youtube_url = p_value where id = v_item.id;
  elsif p_field = 'singer' then
    if p_section = 'praise' then
      update public.setlists set praise_leader_member_id = p_value::uuid, praise_leader_id = null where id = p_setlist_id;
    else
      update public.setlists set worship_leader_member_id = p_value::uuid, worship_leader_id = null where id = p_setlist_id;
    end if;
  elsif p_field = 'service_date' then
    update public.setlists set service_date = p_value::date where id = p_setlist_id;
  elsif p_field = 'setlist' then
    update public.setlists set deleted_at = now(), deleted_by = p_actor where id = p_setlist_id;
  elsif p_field = 'order' then
    if v_first.id is not null and v_second.id is not null then
      update public.setlist_items set song_id = v_second.song_id, service_key = v_second.service_key,
        youtube_url = v_second.youtube_url where id = v_first.id;
      update public.setlist_items set song_id = v_first.song_id, service_key = v_first.service_key,
        youtube_url = v_first.youtube_url where id = v_second.id;
    elsif v_first.id is not null then
      update public.setlist_items set position = 2 where id = v_first.id;
    else
      update public.setlist_items set position = 1 where id = v_second.id;
    end if;
  end if;

  for v_change in select * from jsonb_array_elements(v_changes) loop
    insert into public.setlist_changes(setlist_id, setlist_item_id, change_kind, changed_field,
      previous_value, next_value, changed_by, changed_at, section, position)
    values (p_setlist_id, case when p_field = 'song' and v_next is null then null else v_item.id end,
      case when v_list.service_date < v_today then 'correction' else 'planning' end,
      v_change->>'field', v_change->>'previous', v_change->>'next', p_actor, now(), p_section, p_position);
  end loop;
  return jsonb_build_object('status','saved');
end;
$$;

revoke all on function public.edit_shared_setlist(uuid, uuid, text, text, smallint, text, text, boolean)
  from public, anon, authenticated;
grant execute on function public.edit_shared_setlist(uuid, uuid, text, text, smallint, text, text, boolean) to service_role;

create or replace function public.read_shared_setlist_audit(p_setlist_id uuid, p_offset integer, p_limit integer)
returns table (id uuid, setlist_id uuid, service_date date, section text, "position" smallint,
  field text, previous_value text, next_value text, actor text, actor_id uuid, changed_at timestamptz)
language sql stable security definer set search_path = ''
as $$
  select c.id, c.setlist_id, l.service_date, c.section, c.position, c.changed_field,
    c.previous_value, c.next_value,
    coalesce((select r.display_name from public.setlist_roster_members r
      where r.team_id = l.team_id and r.auth_user_id = c.changed_by order by r.id limit 1),
      nullif(u.email, ''), c.changed_by::text), c.changed_by, c.changed_at
  from public.setlist_changes c join public.setlists l on l.id = c.setlist_id
  left join auth.users u on u.id = c.changed_by
  where p_setlist_id is null or c.setlist_id = p_setlist_id
  order by c.changed_at desc, c.id desc
  offset greatest(0, p_offset) limit least(201, greatest(1, p_limit));
$$;
revoke all on function public.read_shared_setlist_audit(uuid, integer, integer) from public, anon, authenticated;
grant execute on function public.read_shared_setlist_audit(uuid, integer, integer) to service_role;

-- Soft-deleted weeks must not contribute to recency.
create or replace function public.admin_read_personal_song_recency(p_member_id uuid)
returns table (song_id uuid, title text, last_performed_on date, times_performed bigint)
language sql security definer set search_path = public, private
as $$
  select songs.id, songs.title, max(lists.service_date), count(*)
  from public.setlist_items as items
  join public.setlists as lists on lists.id = items.setlist_id
  join public.songs as songs on songs.id = items.song_id
  where ((select private.is_saved_song_admin()) or p_member_id = (select auth.uid()) or exists
    (select 1 from public.setlist_roster_members where id = p_member_id and auth_user_id = (select auth.uid())))
    and lists.deleted_at is null and lists.service_date <= current_date
    and ((items.section = 'praise' and (lists.praise_leader_member_id = p_member_id
      or lists.praise_leader_id = p_member_id or lists.praise_leader_member_id in
      (select id from public.setlist_roster_members where auth_user_id = p_member_id)))
      or (items.section = 'worship' and (lists.worship_leader_member_id = p_member_id
      or lists.worship_leader_id = p_member_id or lists.worship_leader_member_id in
      (select id from public.setlist_roster_members where auth_user_id = p_member_id))))
  group by songs.id, songs.title
  order by max(lists.service_date) desc, songs.title;
$$;

create or replace function public.admin_read_team_song_recency(p_team_id uuid)
returns table (song_id uuid, title text, last_performed_on date, times_performed bigint)
language sql stable security definer set search_path = public, private
as $$
  select repertoire.song_id, songs.title, max(lists.service_date), count(lists.id)
  from public.team_repertoire as repertoire
  join public.songs as songs on songs.id = repertoire.song_id
  left join public.setlist_items as items on items.song_id = repertoire.song_id
  left join public.setlists as lists on lists.id = items.setlist_id
    and lists.team_id = p_team_id and lists.deleted_at is null and lists.service_date <= current_date
  where repertoire.team_id = p_team_id
    and ((select private.is_saved_song_admin()) or exists (
      select 1 from public.setlist_team_members
      where team_id = p_team_id and user_id = (select auth.uid())
    ))
  group by repertoire.song_id, songs.title
  order by max(lists.service_date) nulls first, songs.title;
$$;

revoke all on function public.admin_read_team_song_recency(uuid) from public, anon;
grant execute on function public.admin_read_team_song_recency(uuid) to authenticated;

commit;
