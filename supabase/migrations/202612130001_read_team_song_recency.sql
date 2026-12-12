begin;

create or replace function public.admin_read_team_song_recency(p_team_id uuid)
returns table (song_id uuid, title text, last_performed_on date, times_performed bigint)
language sql stable security definer set search_path = public, private
as $$
  select repertoire.song_id, songs.title, max(lists.service_date), count(lists.id)
  from public.team_repertoire as repertoire
  join public.songs as songs on songs.id = repertoire.song_id
  left join public.setlist_items as items on items.song_id = repertoire.song_id
  left join public.setlists as lists on lists.id = items.setlist_id
    and lists.team_id = p_team_id and lists.service_date <= current_date
  where repertoire.team_id = p_team_id
    and ((select private.is_saved_song_admin()) or exists (
      select 1 from public.setlist_team_members
      where team_id = p_team_id and user_id = (select auth.uid())
    ))
  group by repertoire.song_id, songs.title
  order by max(lists.service_date) nulls first, songs.title;
$$;

revoke all on function public.admin_read_team_song_recency(uuid) from public, anon;
grant execute on function public.admin_read_team_song_recency(uuid) to authenticated;

commit;
