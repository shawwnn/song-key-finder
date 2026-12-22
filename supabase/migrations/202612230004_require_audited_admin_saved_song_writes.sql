begin;

drop policy "Users and admins can create saved songs" on public.saved_songs;
drop policy "Users and admins can update saved songs" on public.saved_songs;
drop policy "Users and admins can delete saved songs" on public.saved_songs;

create policy "Users can create their own saved songs"
  on public.saved_songs for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update their own saved songs"
  on public.saved_songs for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete their own saved songs"
  on public.saved_songs for delete to authenticated
  using ((select auth.uid()) = user_id);

commit;
