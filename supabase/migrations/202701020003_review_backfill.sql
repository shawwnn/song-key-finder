begin;

-- Preserve existing reviewer activity when introducing personal review history.
insert into private.community_reviews(recording_id, reviewer_id, reviewed_at, displayed_key, displayed_mode)
select distinct on (a.recording_id, a.reviewer_id)
  a.recording_id, a.reviewer_id, a.at, r.displayed_key, r.displayed_mode
from (
  select recording_id, reviewer_id, confirmed_at as at from private.community_confirmations
  union all
  select s.recording_id, s.author_id, s.created_at from private.community_suggestions s
  join private.community_reviewers v on v.user_id = s.author_id and v.active
  where not s.dismissed
) a join private.community_recordings r on r.id = a.recording_id
order by a.recording_id, a.reviewer_id, a.at desc;

commit;
