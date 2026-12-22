create table public.song_duplicate_audit (
  id uuid primary key default gen_random_uuid(),
  concern_id uuid not null references public.song_duplicate_concerns(id),
  action text not null check (action in ('dismissed', 'merged')),
  actor_id uuid not null references auth.users(id),
  occurred_at timestamptz not null default now(),
  snapshot jsonb not null
);
alter table public.song_duplicate_audit enable row level security;
revoke all on public.song_duplicate_audit from public, anon, authenticated;
