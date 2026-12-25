create function private.guard_same_song_per_setlist() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  -- Serialize slot writes for this service before checking other slots.
  perform 1 from public.setlists where id = new.setlist_id for update;
  if exists (
    select 1 from public.setlist_items
    where setlist_id = new.setlist_id and song_id = new.song_id and id <> new.id
  ) then
    raise exception using errcode = '23505', message = 'SONG_ALREADY_IN_SETLIST';
  end if;
  return new;
end;
$$;

revoke all on function private.guard_same_song_per_setlist() from public, anon, authenticated;
create trigger guard_same_song_per_setlist
  before insert or update of setlist_id, song_id on public.setlist_items
  for each row execute function private.guard_same_song_per_setlist();
