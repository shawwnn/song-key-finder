-- All changes that can affect a merge preview share the catalog lock.
create function private.lock_song_catalog_write() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform pg_advisory_xact_lock_shared(260026, 1);
  return null;
end;
$$;
revoke all on function private.lock_song_catalog_write() from public, anon, authenticated;
create trigger lock_song_catalog_write before insert or update or delete on public.songs
  for each statement execute function private.lock_song_catalog_write();
create trigger lock_version_catalog_write before insert or update or delete on public.song_versions
  for each statement execute function private.lock_song_catalog_write();
create trigger lock_slot_catalog_write before insert or update or delete on public.setlist_items
  for each statement execute function private.lock_song_catalog_write();
create trigger lock_repertoire_catalog_write before insert or update or delete on public.team_repertoire
  for each statement execute function private.lock_song_catalog_write();
create trigger lock_setlist_catalog_write before insert or update or delete on public.setlists
  for each statement execute function private.lock_song_catalog_write();
