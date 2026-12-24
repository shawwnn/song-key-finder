begin;

create unique index song_posts_active_detection_uidx
  on public.song_posts (poster_id, video_id, detected_key, detected_mode)
  where deleted_at is null and video_id is not null
    and detected_key is not null and detected_mode is not null;

create index song_posts_poster_created_idx on public.song_posts (poster_id, created_at desc);
create index song_posts_created_idx on public.song_posts (created_at desc, id)
  where deleted_at is null;

commit;
