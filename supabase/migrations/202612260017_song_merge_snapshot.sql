-- Keep the original references and details for a reviewed recovery.
create function private.song_merge_snapshot(p_a uuid, p_b uuid) returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'songs', coalesce((select jsonb_agg(to_jsonb(s)) from public.songs as s
      where s.id in (p_a, p_b)), '[]'::jsonb),
    'versions', coalesce((select jsonb_agg(to_jsonb(v)) from public.song_versions as v
      where v.song_id in (p_a, p_b)), '[]'::jsonb),
    'items', coalesce((select jsonb_agg(to_jsonb(i)) from public.setlist_items as i
      where i.song_id in (p_a, p_b)), '[]'::jsonb),
    'repertoire', coalesce((select jsonb_agg(to_jsonb(r)) from public.team_repertoire as r
      where r.song_id in (p_a, p_b)), '[]'::jsonb)
  );
$$;
revoke all on function private.song_merge_snapshot(uuid, uuid) from public, anon, authenticated;
