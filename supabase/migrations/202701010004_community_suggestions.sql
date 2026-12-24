begin;
create table private.community_suggestions (
  id uuid primary key default gen_random_uuid(),
  recording_id uuid not null references private.community_recordings(id),
  tonic private.community_tonic not null,
  mode private.community_mode not null,
  author_id uuid references auth.users(id) on delete set null,
  dismissed boolean not null default false,
  created_at timestamptz not null default now(),
  unique (recording_id, tonic, mode),
  unique (recording_id, id)
);
alter table private.community_suggestions enable row level security;
revoke all on private.community_suggestions from public, anon, authenticated;
commit;
