begin;

-- Preserve every existing row. Resolve duplicates explicitly before applying this migration.
do $$
begin
  if exists (
    select 1 from public.setlists group by team_id, service_date having count(*) > 1
  ) then
    raise exception 'Duplicate team/service dates must be reviewed before rollover is enabled';
  end if;
end;
$$;
create unique index setlists_team_service_date_key on public.setlists(team_id, service_date);

create or replace function private.active_setlist_service_date(p_now timestamptz)
returns date language sql immutable strict set search_path = '' as $$
  select local_day + ((7 - extract(dow from local_day)::integer) % 7)
    + case when extract(dow from local_day) = 0 and local_time >= time '23:00'
      then 7 else 0 end
  from (select (p_now at time zone 'Asia/Manila')::date as local_day,
    (p_now at time zone 'Asia/Manila')::time as local_time) as local_clock;
$$;
revoke all on function private.active_setlist_service_date(timestamptz) from public, anon, authenticated;

create or replace function public.shared_setlist_week_context()
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('active_service_date', d,
    'rollover_in_ms', greatest(1000, ceil(extract(epoch from
      (((d + time '23:00') at time zone 'Asia/Manila') - now())) * 1000)))
  from (select private.active_setlist_service_date(now()) as d) as active;
$$;

create or replace function public.ensure_current_shared_setlist(p_actor uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_date date := private.active_setlist_service_date(now());
  v_team uuid;
  v_count integer;
  v_list public.setlists;
  v_created_id uuid;
begin
  if p_actor is null or not exists (select 1 from auth.users where id = p_actor) then
    raise exception using errcode = '42501', message = 'Invalid actor';
  end if;
  -- Serialize initial team creation and concurrent first visits.
  perform pg_advisory_xact_lock(719202612190002::bigint);
  select count(*) into v_count from public.setlist_teams;
  if v_count > 1 then
    raise exception using errcode = '22023', message = 'Multiple setlist teams require review';
  elsif v_count = 0 then
    insert into public.setlist_teams(name) values ('Worship Team') returning id into v_team;
  else
    select id into v_team from public.setlist_teams limit 1;
  end if;
  insert into public.setlists(team_id, service_date) values (v_team, v_date)
    on conflict (team_id, service_date) do nothing returning id into v_created_id;
  select * into v_list from public.setlists where team_id = v_team and service_date = v_date;
  if v_list.deleted_at is not null then
    raise exception using errcode = '22023', message = 'Active setlist was deleted and needs review';
  end if;
  if v_created_id is not null then
    insert into public.setlist_changes(setlist_id, change_kind, changed_field, next_value, changed_by)
      values (v_created_id, 'planning', 'setlist', 'created', p_actor);
  end if;
  return public.shared_setlist_week_context() || jsonb_build_object('setlist_id', v_list.id);
end;
$$;

-- All application edits pass through this guard, including requests from stale browser tabs.
create or replace function public.edit_shared_setlist_with_week_access(
  p_actor uuid, p_setlist_id uuid, p_field text, p_section text,
  p_position smallint, p_value text, p_expected text, p_confirmed boolean
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_list public.setlists;
  v_active date := private.active_setlist_service_date(now());
  v_admin boolean;
  v_result jsonb;
begin
  select * into v_list from public.setlists where id = p_setlist_id for update;
  if not found or v_list.deleted_at is not null then return jsonb_build_object('status', 'conflict'); end if;
  select exists (select 1 from public.saved_song_admins
    where user_id = p_actor and revoked_at is null) into v_admin;
  if v_list.service_date > v_active then
    raise exception using errcode = '42501', message = 'Future week editing is unavailable';
  end if;
  if (v_list.service_date < v_active or p_field = 'service_date') and not v_admin then
    raise exception using errcode = '42501', message = 'Admin required for past weeks or date changes';
  end if;
  if p_field = 'setlist' and v_list.service_date = v_active then
    raise exception using errcode = '22023', message = 'The active week cannot be deleted';
  end if;
  if p_field = 'service_date' then
    if p_value::date > v_active then
      raise exception using errcode = '22023', message = 'Future week editing is unavailable';
    end if;
  end if;
  v_result := public.edit_shared_setlist(p_actor, p_setlist_id, p_field, p_section,
    p_position, p_value, p_expected, p_confirmed);
  -- The previous writer uses the calendar date. At 11 p.m. Sunday the old week is already past.
  if v_result->>'status' = 'saved' and v_list.service_date < v_active then
    update public.setlist_changes set change_kind = 'correction'
      where setlist_id = p_setlist_id and changed_by = p_actor and changed_at = now()
        and change_kind = 'planning';
  end if;
  return v_result;
end;
$$;

revoke all on function public.shared_setlist_week_context(), public.ensure_current_shared_setlist(uuid),
  public.edit_shared_setlist_with_week_access(uuid, uuid, text, text, smallint, text, text, boolean)
  from public, anon, authenticated;
grant execute on function public.shared_setlist_week_context(), public.ensure_current_shared_setlist(uuid),
  public.edit_shared_setlist_with_week_access(uuid, uuid, text, text, smallint, text, text, boolean)
  to service_role;
revoke execute on function public.edit_shared_setlist(uuid, uuid, text, text, smallint, text, text, boolean)
  from service_role;

commit;
