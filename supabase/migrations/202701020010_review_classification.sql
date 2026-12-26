begin;

create function private.community_classify_reviews(p_search text)
returns table (
  id uuid, poster_id uuid, title text, artist text, source_url text, created_at timestamptz,
  reviewed_at timestamptz, pending_at timestamptz, pending boolean, confirmations bigint
)
language sql stable security definer set search_path = '' as $$
  with details as (
    select c.*, v.reviewed_at,
      (v.reviewed_at is not null and
        (v.displayed_key, v.displayed_mode) is distinct from (r.displayed_key, r.displayed_mode)) as key_changed,
      (select min(s.created_at) from private.community_suggestions s
       where s.recording_id = c.recording_id and not s.dismissed
         and s.author_id is distinct from auth.uid() and s.created_at > v.reviewed_at) as suggestion_at,
      r.displayed_changed_at,
      (select count(*) from private.community_confirmations f
       join private.community_suggestions s on s.id = f.suggestion_id
       where f.recording_id = c.recording_id
         and s.tonic = r.displayed_key and s.mode = r.displayed_mode) as confirmations
    from private.community_review_candidates(p_search) c
    left join private.community_recordings r on r.id = c.recording_id
    left join private.community_reviews v on v.recording_id = c.recording_id and v.reviewer_id = auth.uid()
  )
  select id, poster_id, title, artist, source_url, created_at, reviewed_at,
    case when reviewed_at is null then created_at
      else least(suggestion_at, case when key_changed then displayed_changed_at end) end,
    (reviewed_at is null or key_changed or suggestion_at is not null), confirmations
  from details;
$$;

revoke all on function private.community_classify_reviews(text) from public, anon, authenticated;

commit;
