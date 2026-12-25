begin;
create table private.community_audit (
  id uuid primary key default gen_random_uuid(),
  recording_id uuid references private.community_recordings(id),
  actor_id uuid references auth.users(id) on delete set null,
  action text not null,
  detail jsonb not null default '{}',
  created_at timestamptz not null default now(),
  anonymized_at timestamptz
);
alter table private.community_audit enable row level security;
revoke all on private.community_audit from public, anon, authenticated;
commit;
