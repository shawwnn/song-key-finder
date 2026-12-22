begin;

create or replace function public.admin_apply_setlist_item_correction(
  p_setlist_id uuid, p_section text, p_position smallint, p_field text,
  p_previous_value text, p_next_value text, p_note text
) returns public.setlist_changes
language plpgsql security definer set search_path = '' as $$
declare
  v_item public.setlist_items;
  v_change public.setlist_changes;
  v_previous text;
begin
  if not private.is_saved_song_admin() then raise exception 'Admin access required'; end if;
  if p_field is null or p_field not in ('key', 'youtube_url')
    or p_section is null or p_section not in ('praise', 'worship')
    or p_position is null or p_position not in (1, 2) then
    raise exception 'Invalid setlist correction';
  end if;
  select * into v_item from public.setlist_items
    where setlist_id = p_setlist_id and section = p_section and position = p_position for update;
  if not found then raise exception 'Setlist item not found'; end if;
  if p_field = 'key' then
    v_previous := v_item.service_key;
    update public.setlist_items set service_key = p_next_value where id = v_item.id;
  else
    v_previous := v_item.youtube_url;
    update public.setlist_items set youtube_url = p_next_value where id = v_item.id;
  end if;
  insert into public.setlist_changes
    (setlist_id, setlist_item_id, change_kind, changed_field, previous_value, next_value, changed_by, note)
    values (p_setlist_id, v_item.id, 'correction', p_field, v_previous, p_next_value, auth.uid(), p_note)
    returning * into v_change;
  return v_change;
end;
$$;

revoke all on function public.admin_apply_setlist_item_correction(uuid, text, smallint, text, text, text, text)
  from public, anon;
grant execute on function public.admin_apply_setlist_item_correction(uuid, text, smallint, text, text, text, text)
  to authenticated;
commit;
