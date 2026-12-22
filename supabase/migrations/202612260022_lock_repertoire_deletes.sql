create function private.lock_song_reference_delete() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform pg_advisory_xact_lock_shared(260026, 1);
  return old;
end;
$$;
revoke all on function private.lock_song_reference_delete() from public, anon, authenticated;
create trigger lock_repertoire_delete before delete on public.team_repertoire
  for each row execute function private.lock_song_reference_delete();
