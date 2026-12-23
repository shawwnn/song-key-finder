-- Run only in a disposable database after migrations.
begin;
do $$
declare
  song uuid;
  selected uuid;
  version public.song_versions;
begin
  insert into public.songs(title) values ('the light of life') returning id into song;
  if not exists (select 1 from public.songs where id = song and title = 'The Light of Life') then
    raise exception 'Catalog title was not formatted';
  end if;
  selected := private.resolve_setlist_song(song, 'a different title', false);
  if selected <> song or not exists (
    select 1 from public.songs where id = song and title = 'The Light of Life'
  ) then raise exception 'Selecting a song renamed it'; end if;
  version := private.resolve_shared_song_version(
    '{"title":"i LOVE grace","createNew":true,"titleSpellingOverride":true}'::jsonb);
  if not exists (select 1 from public.songs where id = version.song_id and title = 'i LOVE grace') then
    raise exception 'Explicit catalog spelling was lost';
  end if;
  insert into public.songs(title) values ('another song') returning id into song;
  if not exists (select 1 from public.songs where id = song and title = 'Another Song') then
    raise exception 'Spelling override leaked';
  end if;
end;
$$;
rollback;
