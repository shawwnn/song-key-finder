begin;

create table public.setlists (
  id uuid primary key default gen_random_uuid(),
  service_date date not null,
  praise_leader_id uuid references auth.users(id),
  worship_leader_id uuid references auth.users(id)
);

create table public.setlist_items (
  id uuid primary key default gen_random_uuid(),
  setlist_id uuid not null references public.setlists(id) on delete cascade,
  section text not null check (section in ('praise', 'worship')),
  position smallint not null check (position in (1, 2)),
  song_id uuid not null references public.songs(id),
  service_key text check (char_length(service_key) between 1 and 12),
  youtube_url text check (
    char_length(youtube_url) <= 2048
    and youtube_url ~ '^https://((www|m|music)\.)?youtube\.com/|^https://youtu\.be/'
  ),
  entered_by uuid not null references auth.users(id),
  entered_at timestamptz not null default now(),
  unique (setlist_id, section, position)
);

alter table public.setlists enable row level security;
alter table public.setlist_items enable row level security;
revoke all on table public.setlists, public.setlist_items from public, anon, authenticated;

commit;
