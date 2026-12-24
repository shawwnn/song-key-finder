begin;
create domain private.community_tonic as text check (value in
  ('C','C#','Db','D','D#','Eb','E','F','F#','Gb','G','G#','Ab','A','A#','Bb','B'));
create domain private.community_mode as text check (value in ('Major', 'Minor'));
create table private.community_recordings (
  id uuid primary key default gen_random_uuid(),
  original_key private.community_tonic not null,
  original_mode private.community_mode not null,
  displayed_key private.community_tonic not null,
  displayed_mode private.community_mode not null,
  admin_override boolean not null default false,
  key_changes boolean not null default false,
  created_at timestamptz not null default now()
);
alter table private.community_recordings enable row level security;
revoke all on private.community_recordings from public, anon, authenticated;
commit;
