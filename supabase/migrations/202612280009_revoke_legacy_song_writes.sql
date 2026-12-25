-- Shared song changes must go through the verified application server.
revoke execute on function public.save_setlist_song(
  uuid, text, smallint, uuid, text, text, text, text, uuid, boolean
) from public, anon, authenticated;
revoke execute on function public.save_setlist_song_with_leader(
  uuid, text, smallint, uuid, text, text, text, text, uuid, boolean, text, uuid
) from public, anon, authenticated;
revoke execute on function public.update_setlist_song_details(
  uuid, text, smallint, text, text, boolean, boolean
) from public, anon, authenticated;
revoke execute on function public.update_setlist_song_leader(
  uuid, uuid, text, uuid
) from public, anon, authenticated;
