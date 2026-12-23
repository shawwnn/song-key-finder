-- Run only in a disposable database after migrations.
begin;
do $$
declare
  song uuid;
  selected uuid;
begin
  insert into public.songs(title) values ('the light of life') returning id into song;
  if not exists (select 1 from public.songs where id = song and title = 'The Light of Life') then
    raise exception 'Catalog title was not formatted';
  end if;
  selected := private.resolve_setlist_song(song, 'a different title', false);
  if selected <> song or not exists (
    select 1 from public.songs where id = song and title = 'The Light of Life'
  ) then raise exception 'Selecting a song renamed it'; end if;
end;
$$;
rollback;
