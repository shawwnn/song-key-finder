create table public.bulletin_entries (
  id text primary key check (char_length(id) between 1 and 100),
  feature text not null check (char_length(feature) between 1 and 80),
  kind text not null check (kind in ('new', 'improved', 'removed')),
  title text not null check (char_length(title) between 1 and 100),
  description text not null check (char_length(description) between 1 and 280),
  source_commit text not null check (source_commit ~ '^[0-9a-f]{40}$'),
  status text not null default 'draft' check (status in ('draft', 'published', 'rejected', 'unpublished')),
  created_at timestamptz not null default now(),
  published_at timestamptz,
  check ((status in ('published', 'unpublished')) = (published_at is not null))
);

alter table public.bulletin_entries enable row level security;
revoke all on public.bulletin_entries from anon, authenticated;
create index bulletin_published_idx on public.bulletin_entries (published_at desc) where status = 'published';
