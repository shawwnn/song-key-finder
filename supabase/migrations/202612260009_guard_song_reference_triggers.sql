create trigger guard_active_version before insert on public.song_versions
  for each row execute function private.guard_active_song_reference();
create trigger guard_active_setlist_song before insert or update of song_id on public.setlist_items
  for each row execute function private.guard_active_song_reference();
create trigger guard_active_repertoire_song before insert or update of song_id on public.team_repertoire
  for each row execute function private.guard_active_song_reference();
