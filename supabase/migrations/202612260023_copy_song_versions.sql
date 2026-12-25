create function private.copy_song_versions(p_source uuid, p_target uuid) returns void
language plpgsql set search_path = '' as $$
declare v public.song_versions;
begin
  for v in select * from public.song_versions where song_id = p_source order by id loop
    perform private.ensure_song_version(p_target, v.service_key, v.youtube_url, v.artist);
  end loop;
end;
$$;
revoke all on function private.copy_song_versions(uuid, uuid) from public, anon, authenticated;
