begin;
create table private.community_confirmations (
  recording_id uuid not null references private.community_recordings(id),
  reviewer_id uuid not null references private.community_reviewers(user_id) on delete cascade,
  suggestion_id uuid not null,
  confirmed_at timestamptz not null default now(),
  primary key (recording_id, reviewer_id),
  foreign key (recording_id, suggestion_id) references private.community_suggestions(recording_id, id)
);
alter table private.community_confirmations enable row level security;
revoke all on private.community_confirmations from public, anon, authenticated;
commit;
