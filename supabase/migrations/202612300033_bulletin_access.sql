grant select (id, feature, kind, title, description, status, created_at, published_at)
  on public.bulletin_entries to anon, authenticated;
grant update (title, description, status) on public.bulletin_entries to authenticated;
grant insert on public.bulletin_entries to service_role;
grant select (id) on public.bulletin_entries to service_role;

create policy bulletin_public_read on public.bulletin_entries for select
  to anon, authenticated using (status = 'published');

create policy bulletin_admin_read on public.bulletin_entries for select
  to authenticated using ((select private.is_saved_song_admin()));

create policy bulletin_admin_update on public.bulletin_entries for update
  to authenticated using ((select private.is_saved_song_admin()))
  with check ((select private.is_saved_song_admin()));
