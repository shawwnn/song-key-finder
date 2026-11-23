alter table public.saved_songs
  add column if not exists artist text check (
    artist is null
    or (
      artist = btrim(artist)
      and char_length(artist) between 1 and 200
    )
  );
