create table public.song_duplicate_concerns (
  id uuid primary key default gen_random_uuid(),
  song_a uuid not null references public.songs(id),
  song_b uuid not null references public.songs(id),
  fingerprint_a text not null,
  fingerprint_b text not null,
  status text not null default 'pending' check (status in ('pending', 'dismissed', 'merged')),
  created_at timestamptz not null default now(),
  resolved_at timestamptz,
  resolved_by uuid references auth.users(id),
  unique (song_a, song_b),
  check (song_a < song_b)
);
alter table public.song_duplicate_concerns enable row level security;
revoke all on public.song_duplicate_concerns from public, anon, authenticated;
