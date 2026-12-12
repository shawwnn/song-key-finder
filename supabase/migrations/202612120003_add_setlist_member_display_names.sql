begin;

alter table public.setlist_team_members add column display_name text;
alter table public.setlist_team_members add constraint setlist_member_display_name_check check (
  display_name is null or (
    display_name = btrim(display_name) and char_length(display_name) between 1 and 120
  )
);

create or replace function public.admin_list_setlist_correction_members(p_setlist_id uuid)
returns table (user_id uuid, display_name text)
language sql security definer set search_path = public, private
as $$
  select members.user_id, members.display_name
  from public.setlist_team_members as members
  join public.setlists as lists on lists.team_id = members.team_id
  where lists.id = p_setlist_id
    and members.display_name is not null
    and (select private.is_saved_song_admin())
  order by lower(members.display_name), members.user_id;
$$;

revoke all on function public.admin_list_setlist_correction_members(uuid) from public, anon;
grant execute on function public.admin_list_setlist_correction_members(uuid) to authenticated;

commit;
