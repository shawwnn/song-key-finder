begin;

create table public.song_versions (
  id uuid primary key default gen_random_uuid(),
  song_id uuid not null references public.songs(id),
  service_key text check (service_key = btrim(service_key) and char_length(service_key) between 1 and 12),
  youtube_url text,
  youtube_video_id text generated always as (private.song_video_id(youtube_url)) stored,
  artist text check (artist = btrim(artist) and char_length(artist) between 1 and 200),
  created_at timestamptz not null default now(),
  constraint song_versions_video_valid check (
    youtube_url is null or (char_length(youtube_url) <= 2048 and youtube_video_id is not null)
  ),
  unique (id, song_id)
);

alter table public.song_versions enable row level security;
revoke all on public.song_versions from public, anon, authenticated;

alter table public.setlist_items add column song_version_id uuid;
alter table public.setlist_items add constraint setlist_items_song_version_fk
  foreign key (song_version_id, song_id) references public.song_versions(id, song_id);

commit;
