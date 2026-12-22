-- Existing same-title pairs also need review. No songs are merged here.
select private.refresh_song_concerns(id) from public.songs where merged_into is null order by id;
