create function private.resolve_shared_song_version(p_selection jsonb) returns public.song_versions
language plpgsql set search_path = '' as $$
declare
  v_song uuid;
  v_version uuid := (p_selection->>'versionId')::uuid;
  v_result public.song_versions;
begin
  v_song := private.resolve_setlist_song((p_selection->>'songId')::uuid,
    p_selection->>'title', coalesce((p_selection->>'createNew')::boolean, false));
  if v_version is not null then
    if p_selection->>'songId' is null or p_selection->>'key' is not null
      or p_selection->>'youtubeUrl' is not null or p_selection->>'artist' is not null then
      raise exception 'Select a version or provide details';
    end if;
  else
    v_version := private.ensure_song_version(v_song, p_selection->>'key',
      p_selection->>'youtubeUrl', p_selection->>'artist');
  end if;
  select * into v_result from public.song_versions where id = v_version and song_id = v_song;
  if not found then raise exception 'Invalid song version'; end if;
  return v_result;
end;
$$;
revoke all on function private.resolve_shared_song_version(jsonb) from public, anon, authenticated;
