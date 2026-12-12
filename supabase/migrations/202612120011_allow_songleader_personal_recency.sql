begin;

create or replace function public.admin_read_personal_song_recency(p_member_id uuid)
returns table (song_id uuid, title text, last_performed_on date, times_performed bigint)
language sql security definer set search_path = public, private
as $$
  select songs.id, songs.title, max(lists.service_date), count(*)
  from public.setlist_items as items
  join public.setlists as lists on lists.id = items.setlist_id
  join public.songs as songs on songs.id = items.song_id
  where ((select private.is_saved_song_admin()) or p_member_id = (select auth.uid()) or exists
    (select 1 from public.setlist_roster_members where id = p_member_id and auth_user_id = (select auth.uid())))
    and lists.service_date <= current_date
    and ((items.section = 'praise' and (lists.praise_leader_member_id = p_member_id
      or lists.praise_leader_id = p_member_id or lists.praise_leader_member_id in
      (select id from public.setlist_roster_members where auth_user_id = p_member_id)))
      or (items.section = 'worship' and (lists.worship_leader_member_id = p_member_id
      or lists.worship_leader_id = p_member_id or lists.worship_leader_member_id in
      (select id from public.setlist_roster_members where auth_user_id = p_member_id))))
  group by songs.id, songs.title
  order by max(lists.service_date) desc, songs.title;
$$;

commit;
