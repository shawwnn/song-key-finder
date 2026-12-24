begin;

grant select, insert on public.song_posts to authenticated;
grant update (title, artist, source_url, video_id, key_tonic, mode, deleted_at, updated_at)
  on public.song_posts to authenticated;

create policy "Signed in users read posts" on public.song_posts
  for select to authenticated using (deleted_at is null or poster_id = (select auth.uid()));

create policy "Posters create posts" on public.song_posts
  for insert to authenticated with check (poster_id = (select auth.uid()) and deleted_at is null);

create policy "Posters edit posts" on public.song_posts
  for update to authenticated using (poster_id = (select auth.uid()))
  with check (poster_id = (select auth.uid()));

commit;
