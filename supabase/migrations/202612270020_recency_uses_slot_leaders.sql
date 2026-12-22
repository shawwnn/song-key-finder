-- Use weekly assignments where recorded. Preserve the earlier section-based recency for legacy slots.
create or replace function public.admin_read_personal_song_recency(p_member_id uuid)
returns table (song_id uuid, title text, last_performed_on date, times_performed bigint)
language sql security definer set search_path = '' as $$
  select s.id, s.title, max(l.service_date), count(*)
  from public.setlist_items as i
  join public.setlists as l on l.id = i.setlist_id
  join public.songs as s on s.id = i.song_id
  left join public.setlist_roster_members as r on r.id = i.song_leader_member_id and r.team_id = l.team_id
  where ((select private.is_saved_song_admin()) or p_member_id = (select auth.uid()) or exists (
    select 1 from public.setlist_roster_members where id = p_member_id and auth_user_id = (select auth.uid())
  )) and l.service_date <= current_date and (
    (i.song_leader_source is not null and (r.id = p_member_id or r.auth_user_id = p_member_id))
    or (i.song_leader_source is null and (
      (i.section = 'praise' and (l.praise_leader_member_id = p_member_id or l.praise_leader_id = p_member_id
        or l.praise_leader_member_id in (select id from public.setlist_roster_members
          where auth_user_id = p_member_id)))
      or (i.section = 'worship' and (l.worship_leader_member_id = p_member_id or l.worship_leader_id = p_member_id
        or l.worship_leader_member_id in (select id from public.setlist_roster_members
          where auth_user_id = p_member_id)))
    ))
  )
  group by s.id, s.title order by max(l.service_date) desc, s.title;
$$;
revoke all on function public.admin_read_personal_song_recency(uuid) from public, anon;
grant execute on function public.admin_read_personal_song_recency(uuid) to authenticated;
