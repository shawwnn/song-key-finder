create function public.admin_correct_song_leader(
  p_setlist uuid, p_item uuid, p_leader uuid, p_note text
) returns uuid language plpgsql security definer set search_path = '' as $$
declare v_item public.setlist_items; v_change uuid;
begin
  perform private.require_song_admin();
  perform pg_advisory_xact_lock_shared(260026, 1);
  perform 1 from public.setlists where id = p_setlist for update;
  if not found then raise exception 'Setlist not found'; end if;
  select * into v_item from public.setlist_items where id = p_item and setlist_id = p_setlist for update;
  if not found then raise exception 'Setlist slot not found'; end if;
  perform private.apply_slot_song_leader(p_item, 'manual', p_leader);
  insert into public.setlist_changes(setlist_id, setlist_item_id, change_kind, changed_field,
    previous_value, next_value, changed_by, note)
    values (p_setlist, p_item, 'correction', 'song_leader', v_item.song_leader_member_id::text,
      p_leader::text, auth.uid(), p_note) returning id into v_change;
  return v_change;
end;
$$;
revoke all on function public.admin_correct_song_leader(uuid, uuid, uuid, text) from public, anon;
grant execute on function public.admin_correct_song_leader(uuid, uuid, uuid, text) to authenticated;
