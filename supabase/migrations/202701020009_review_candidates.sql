begin;

create function private.community_review_candidates(p_search text)
returns table (
  id uuid, poster_id uuid, title text, artist text, source_url text, created_at timestamptz, recording_id uuid
)
language sql stable security definer set search_path = '' as $$
  select distinct on (coalesce('r:' || l.recording_id::text, 'p:' || p.id::text))
    p.id, p.poster_id, p.title, p.artist, p.source_url, p.created_at, l.recording_id
  from public.song_posts p left join private.community_post_links l on l.post_id = p.id
  where p.deleted_at is null and p.poster_id <> auth.uid()
    and not exists (
      select 1 from private.community_post_links own
      join public.song_posts op on op.id = own.post_id
      where own.recording_id = l.recording_id and op.poster_id = auth.uid()
    )
    and (coalesce(btrim(p_search), '') = ''
      or position(lower(btrim(p_search)) in lower(p.title)) > 0
      or position(lower(btrim(p_search)) in lower(coalesce(p.artist, ''))) > 0)
  order by coalesce('r:' || l.recording_id::text, 'p:' || p.id::text), p.created_at, p.id;
$$;

revoke all on function private.community_review_candidates(text) from public, anon, authenticated;

commit;
