-- Share the catalog lock with merges before creating any new song references.
create function private.guard_active_song_reference() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform pg_advisory_xact_lock_shared(260026, 1);
  if not exists (select 1 from public.songs where id = new.song_id and merged_into is null) then
    raise exception using errcode = '23514', message = 'SONG_ARCHIVED';
  end if;
  return new;
end;
$$;
revoke all on function private.guard_active_song_reference() from public, anon, authenticated;
