create function private.song_identity_fingerprint(p_song uuid) returns text
language sql stable set search_path = '' as $$
  select md5(jsonb_build_array(private.song_title_key(s.title), coalesce((
    select jsonb_agg(jsonb_build_array(v.service_key, v.youtube_video_id, lower(v.artist)) order by v.id)
    from public.song_versions as v where v.song_id = s.id
  ), '[]'::jsonb))::text) from public.songs as s where s.id = p_song;
$$;
revoke all on function private.song_identity_fingerprint(uuid) from public, anon, authenticated;
