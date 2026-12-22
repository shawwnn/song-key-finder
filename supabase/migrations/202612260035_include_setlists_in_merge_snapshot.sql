-- Keep the original references and details for a reviewed recovery.
create or replace function private.song_merge_snapshot(p_a uuid, p_b uuid) returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'songs', coalesce((select jsonb_agg(to_jsonb(s) order by s.id) from public.songs as s
      where s.id in (p_a, p_b)), '[]'::jsonb),
    'versions', coalesce((select jsonb_agg(to_jsonb(v) order by v.id) from public.song_versions as v
      where v.song_id in (p_a, p_b)), '[]'::jsonb),
    'items', coalesce((select jsonb_agg(to_jsonb(i) order by i.id) from public.setlist_items as i
      where i.song_id in (p_a, p_b)), '[]'::jsonb),
    'setlists', coalesce((select jsonb_agg(to_jsonb(l) order by l.id) from public.setlists as l
      where exists (select 1 from public.setlist_items as i where i.setlist_id = l.id
        and i.song_id in (p_a, p_b))), '[]'::jsonb),
    'repertoire', coalesce((select jsonb_agg(to_jsonb(r) order by r.team_id, r.song_id) from public.team_repertoire as r
      where r.song_id in (p_a, p_b)), '[]'::jsonb)
  );
$$;
revoke all on function private.song_merge_snapshot(uuid, uuid) from public, anon, authenticated;
