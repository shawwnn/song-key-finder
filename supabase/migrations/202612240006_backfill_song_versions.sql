-- Preserve original song IDs and slot details. Invalid legacy URLs remain unmapped for review.
update public.setlist_items as item
set song_version_id = private.ensure_song_version(item.song_id, item.service_key, item.youtube_url, null)
where item.song_version_id is null
  and (item.youtube_url is null or private.song_video_id(item.youtube_url) is not null);
