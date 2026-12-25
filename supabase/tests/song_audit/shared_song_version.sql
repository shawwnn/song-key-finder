do $$
declare a public.song_versions; b public.song_versions;
begin
  a := private.resolve_shared_song_version(jsonb_build_object(
    'songId', pg_temp.audit_id(8), 'title', 'Audit Song', 'key', 'G'));
  b := private.resolve_shared_song_version(jsonb_build_object(
    'songId', pg_temp.audit_id(8), 'title', 'Audit Song', 'versionId', a.id));
  if a.id <> b.id then raise exception 'Version was not reused'; end if;
  begin
    perform private.resolve_shared_song_version(jsonb_build_object(
      'songId', pg_temp.audit_id(8), 'title', 'Audit Song', 'versionId', a.id, 'key', 'A'));
    raise exception 'Mixed version details accepted';
  exception when raise_exception then
    if sqlerrm <> 'Select a version or provide details' then raise; end if;
  end;
end;
$$;
