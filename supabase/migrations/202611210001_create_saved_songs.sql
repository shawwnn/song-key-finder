create table public.saved_songs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  song_title text not null check (
    song_title = btrim(song_title)
    and char_length(song_title) between 1 and 200
  ),
  key_tonic text not null check (key_tonic in ('C', 'C#', 'Db', 'D', 'D#', 'Eb', 'E', 'F', 'F#', 'Gb', 'G', 'G#', 'Ab', 'A', 'A#', 'Bb', 'B')),
  mode text not null check (mode in ('Major', 'Minor')),
  source_url text check (
    source_url is null
    or (
      char_length(source_url) <= 2048
      and source_url ~ '^https://((www|m|music)\.)?youtube\.com/'
      or char_length(source_url) <= 2048
      and source_url ~ '^https://youtu\.be/'
    )
  ),
  created_at timestamptz not null default now()
);

create index saved_songs_user_created_idx
  on public.saved_songs (user_id, created_at desc);

alter table public.saved_songs enable row level security;

revoke all on table public.saved_songs from anon, authenticated;
grant select, insert, update, delete on table public.saved_songs to authenticated;

create policy "Users can view their own saved songs"
  on public.saved_songs for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can create their own saved songs"
  on public.saved_songs for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update their own saved songs"
  on public.saved_songs for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete their own saved songs"
  on public.saved_songs for delete
  to authenticated
  using ((select auth.uid()) = user_id);
