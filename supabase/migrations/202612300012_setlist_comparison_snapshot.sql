create function private.setlist_comparison_snapshot(p_item uuid) returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'itemId', i.id, 'setlistId', i.setlist_id, 'section', i.section, 'position', i.position,
    'songId', i.song_id, 'versionId', i.song_version_id, 'title', s.title,
    'key', i.service_key, 'url', i.youtube_url
  )
  from public.setlist_items i join public.songs s on s.id = i.song_id where i.id = p_item;
$$;
revoke all on function private.setlist_comparison_snapshot(uuid) from public, anon, authenticated;
