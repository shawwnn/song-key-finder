begin;
create table private.community_post_links (
  post_id uuid primary key references public.song_posts(id) on delete cascade,
  recording_id uuid not null references private.community_recordings(id)
);
create index on private.community_post_links(recording_id);
alter table private.community_post_links enable row level security;
revoke all on private.community_post_links from public, anon, authenticated;
commit;
