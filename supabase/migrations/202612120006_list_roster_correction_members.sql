begin;

drop function public.admin_list_setlist_correction_members(uuid);

create or replace function public.admin_list_setlist_correction_members(p_setlist_id uuid)
returns table (member_id uuid, display_name text)
language sql security definer set search_path = public, private
as $$
  select roster.id, roster.display_name
  from public.setlist_roster_members as roster
  join public.setlists as lists on lists.team_id = roster.team_id
  where lists.id = p_setlist_id
    and (select private.is_saved_song_admin())
  order by lower(roster.display_name), roster.id;
$$;

revoke all on function public.admin_list_setlist_correction_members(uuid) from public, anon;
grant execute on function public.admin_list_setlist_correction_members(uuid) to authenticated;

commit;
