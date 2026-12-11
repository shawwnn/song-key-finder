begin;

grant insert on public.songs to authenticated;
grant insert, update on public.setlist_items to authenticated;

create policy "Authenticated users can read shared songs"
  on public.songs for select to authenticated using (true);

create policy "Authenticated users can add shared songs"
  on public.songs for insert to authenticated with check (true);

create policy "Team members can add setlist items"
  on public.setlist_items for insert to authenticated
  with check (setlist_id in (select id from public.setlists) and entered_by = (select auth.uid()));

create policy "Team members can update setlist items"
  on public.setlist_items for update to authenticated
  using (setlist_id in (select id from public.setlists))
  with check (setlist_id in (select id from public.setlists));

commit;
