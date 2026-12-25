create function private.watch_song_identity() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_table_name = 'songs' then
    perform private.refresh_song_concerns(new.id);
  elsif tg_op = 'DELETE' then
    perform private.refresh_song_concerns(old.song_id);
  else
    perform private.refresh_song_concerns(new.song_id);
    if tg_op = 'UPDATE' and old.song_id <> new.song_id then
      perform private.refresh_song_concerns(old.song_id);
    end if;
  end if;
  return null;
end;
$$;
revoke all on function private.watch_song_identity() from public, anon, authenticated;
create trigger watch_song_title after insert or update of title, merged_into on public.songs
  for each row execute function private.watch_song_identity();
create trigger watch_song_version after insert or update or delete on public.song_versions
  for each row execute function private.watch_song_identity();
