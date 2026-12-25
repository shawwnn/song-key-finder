create or replace function public.admin_apply_setlist_identity_correction(
  p_setlist_id uuid, p_section text, p_position smallint, p_field text,
  p_previous_value text, p_next_value text, p_next_id uuid, p_note text
) returns public.setlist_changes
language plpgsql security definer set search_path = '' as $$
declare
  v_item public.setlist_items;
  v_list public.setlists;
  v_change public.setlist_changes;
  v_member uuid;
  v_user uuid;
  v_previous text;
begin
  if not private.is_saved_song_admin() then raise exception 'Admin access required'; end if;
  if p_field is null or p_field not in ('song', 'singer') or p_section is null
    or p_section not in ('praise', 'worship') or p_position is null or p_position not in (1, 2)
    or p_next_id is null then raise exception 'Invalid identity correction'; end if;
  select * into v_list from public.setlists where id = p_setlist_id for update;
  if not found then raise exception 'Setlist not found'; end if;
  select * into v_item from public.setlist_items
    where setlist_id = p_setlist_id and section = p_section and position = p_position for update;
  if not found then raise exception 'Setlist item not found'; end if;
  if p_field = 'song' then
    if not exists (select 1 from public.songs where id = p_next_id) then raise exception 'Song not found'; end if;
    v_previous := v_item.song_id::text;
    update public.setlist_items set song_id = p_next_id where id = v_item.id;
  else
    v_previous := case when p_section = 'praise' then coalesce(v_list.praise_leader_member_id, v_list.praise_leader_id)
      else coalesce(v_list.worship_leader_member_id, v_list.worship_leader_id) end::text;
    select id into v_member from public.setlist_roster_members where id = p_next_id and team_id = v_list.team_id;
    if v_member is null and exists (select 1 from auth.users where id = p_next_id) then
      v_user := p_next_id;
    end if;
    if v_member is null and v_user is null then raise exception 'Singer not found'; end if;
    update public.setlists set
      praise_leader_member_id = case when p_section = 'praise' then v_member else praise_leader_member_id end,
      praise_leader_id = case when p_section = 'praise' then v_user else praise_leader_id end,
      worship_leader_member_id = case when p_section = 'worship' then v_member else worship_leader_member_id end,
      worship_leader_id = case when p_section = 'worship' then v_user else worship_leader_id end
      where id = p_setlist_id;
  end if;
  insert into public.setlist_changes
    (setlist_id, setlist_item_id, change_kind, changed_field, previous_value, next_value, changed_by, note)
    values (p_setlist_id, v_item.id, 'correction', p_field, v_previous, p_next_id::text, auth.uid(), p_note)
    returning * into v_change;
  return v_change;
end;
$$;
