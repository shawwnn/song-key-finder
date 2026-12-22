create function private.ensure_song_version(
  p_song uuid, p_key text, p_url text, p_artist text
) returns uuid language plpgsql set search_path = '' as $$
declare
  v_key text := nullif(btrim(p_key), '');
  v_url text := nullif(btrim(p_url), '');
  v_artist text := nullif(btrim(p_artist), '');
  v_video text := private.song_video_id(v_url);
  v_id uuid;
begin
  if v_url is not null and v_video is null then raise exception 'Invalid YouTube video'; end if;
  insert into public.song_versions(song_id, service_key, youtube_url, artist)
    values (p_song, v_key, v_url, v_artist) on conflict do nothing returning id into v_id;
  if v_id is not null then return v_id; end if;
  select id into v_id from public.song_versions
    where song_id = p_song and service_key is not distinct from v_key
      and youtube_video_id is not distinct from v_video
      and lower(artist) is not distinct from lower(v_artist);
  if v_id is null then raise exception 'Song version could not be resolved'; end if;
  return v_id;
end;
$$;

revoke all on function private.ensure_song_version(uuid, text, text, text) from public, anon, authenticated;
