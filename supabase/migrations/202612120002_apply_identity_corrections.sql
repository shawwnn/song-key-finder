begin;

create or replace function public.admin_apply_setlist_identity_correction(
  p_setlist_id uuid, p_section text, p_position smallint, p_field text,
  p_previous_value text, p_next_value text, p_next_id uuid, p_note text
) returns public.setlist_changes
language plpgsql security definer set search_path = public, private
as $$
declare
  v_item public.setlist_items;
  v_change public.setlist_changes;
begin
  if not (select private.is_saved_song_admin()) then raise exception 'Admin access required'; end if;
  if p_field not in ('song', 'singer') or p_section not in ('praise', 'worship') or p_position not in (1, 2) then
    raise exception 'Invalid identity correction';
  end if;
  if p_next_id is null then raise exception 'Replacement identity required'; end if;
  select * into v_item from public.setlist_items
    where setlist_id = p_setlist_id and section = p_section and position = p_position for update;
  if not found then raise exception 'Setlist item not found'; end if;
  if p_field = 'song' then
    if not exists (select 1 from public.songs where id = p_next_id) then raise exception 'Song not found'; end if;
    update public.setlist_items set song_id = p_next_id where id = v_item.id;
  elsif not exists (select 1 from auth.users where id = p_next_id) then
    raise exception 'Singer not found';
  elsif p_section = 'praise' then
    update public.setlists set praise_leader_id = p_next_id where id = p_setlist_id;
  else
    update public.setlists set worship_leader_id = p_next_id where id = p_setlist_id;
  end if;
  insert into public.setlist_changes
    (setlist_id, setlist_item_id, change_kind, changed_field, previous_value, next_value, changed_by, note)
    values (p_setlist_id, v_item.id, 'correction', p_field, p_previous_value, p_next_value, auth.uid(), p_note)
    returning * into v_change;
  return v_change;
end;
$$;

revoke all on function public.admin_apply_setlist_identity_correction(
  uuid, text, smallint, text, text, text, uuid, text
) from public, anon;
grant execute on function public.admin_apply_setlist_identity_correction(
  uuid, text, smallint, text, text, text, uuid, text
) to authenticated;

commit;
