begin;

create table public.song_posts (
  id uuid primary key default gen_random_uuid(),
  poster_id uuid not null references auth.users(id),
  song_id uuid references public.songs(id),
  title text not null check (char_length(btrim(title)) between 1 and 200),
  artist text check (char_length(artist) <= 200),
  source_url text,
  video_id text check (video_id ~ '^[A-Za-z0-9_-]{11}$'),
  key_tonic text not null check (key_tonic in
    ('C','C#','Db','D','D#','Eb','E','F','F#','Gb','G','G#','Ab','A','A#','Bb','B')),
  mode text not null check (mode in ('Major', 'Minor')),
  detected_key text,
  detected_mode text,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.song_posts enable row level security;
revoke all on public.song_posts from public, anon, authenticated;

commit;
