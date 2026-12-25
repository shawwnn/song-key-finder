begin;

create function public.read_visible_song_usage(p_song_ids uuid[])
returns table (song_id uuid, last_used_on date)
language sql stable security invoker set search_path = ''
as $$
  select items.song_id, max(lists.service_date)
  from public.setlist_items as items
  join public.setlists as lists on lists.id = items.setlist_id
  join public.setlist_team_members as memberships on memberships.team_id = lists.team_id
  where memberships.user_id = (select auth.uid())
    and items.song_id = any(coalesce(p_song_ids, array[]::uuid[]))
    and lists.service_date <= (now() at time zone 'Asia/Manila')::date
  group by items.song_id;
$$;

revoke all on function public.read_visible_song_usage(uuid[]) from public, anon;
grant execute on function public.read_visible_song_usage(uuid[]) to authenticated;

commit;
