-- A version is unique within an explicitly selected song, including missing optional values.
create unique index song_versions_identity_uidx
  on public.song_versions(song_id, service_key, youtube_video_id, lower(artist)) nulls not distinct;
