create function public.update_setlist_song_leader(
  p_setlist uuid, p_item uuid, p_source text, p_leader uuid
) returns void language plpgsql security definer set search_path = '' as $$
begin
  perform private.lock_editable_setlist(p_setlist);
  if not exists (select 1 from public.setlist_items where id = p_item and setlist_id = p_setlist) then
    raise exception 'Setlist slot not found';
  end if;
  perform private.apply_slot_song_leader(p_item, p_source, p_leader);
end;
$$;
revoke all on function public.update_setlist_song_leader(uuid, uuid, text, uuid) from public, anon;
grant execute on function public.update_setlist_song_leader(uuid, uuid, text, uuid) to authenticated;
