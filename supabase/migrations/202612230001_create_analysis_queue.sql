begin;

create table public.analysis_queue_entries (
  id uuid primary key default gen_random_uuid(),
  owner_user_id uuid references auth.users(id) on delete cascade,
  guest_hash text,
  url text not null check (length(url) <= 2048),
  status text not null default 'queued'
    check (status in ('queued', 'processing', 'waiting_to_retry', 'complete', 'failed')),
  attempts integer not null default 0 check (attempts between 0 and 2),
  provider_job_id text,
  lease_token uuid,
  lease_until timestamptz,
  next_check_at timestamptz,
  retry_at timestamptz,
  result jsonb,
  error jsonb,
  created_at timestamptz not null default now(),
  started_at timestamptz,
  completed_at timestamptz,
  check ((owner_user_id is null) <> (guest_hash is null)),
  check ((lease_token is null) = (lease_until is null)),
  check ((status in ('complete', 'failed')) = (completed_at is not null))
);

alter table public.analysis_queue_entries enable row level security;
revoke all on public.analysis_queue_entries from public, anon, authenticated;
grant select, insert, update, delete on public.analysis_queue_entries to service_role;

create index analysis_queue_pending_idx on public.analysis_queue_entries (created_at, id)
  where status in ('queued', 'processing', 'waiting_to_retry');
create index analysis_queue_owner_idx on public.analysis_queue_entries (owner_user_id, completed_at);

commit;
