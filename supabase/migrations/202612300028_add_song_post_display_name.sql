begin;

alter table public.song_posts
  add column poster_name text not null default 'Community member'
    check (char_length(btrim(poster_name)) between 1 and 120);

commit;
