begin;

create or replace function public.admin_save_setlist_roster_member(
  p_team_id uuid, p_display_name text, p_auth_user_id uuid default null, p_member_id uuid default null
) returns public.setlist_roster_members
language plpgsql security definer set search_path = public, private
as $$
declare
  v_member public.setlist_roster_members;
begin
  if not (select private.is_saved_song_admin()) then raise exception 'Admin access required'; end if;
  if not exists (select 1 from public.setlist_teams where id = p_team_id) then raise exception 'Team not found'; end if;
  if p_display_name is null or char_length(btrim(p_display_name)) not between 1 and 120 then
    raise exception 'Display name required';
  end if;
  if p_auth_user_id is not null and not exists (select 1 from auth.users where id = p_auth_user_id) then
    raise exception 'Auth user not found';
  end if;
  if p_member_id is null then
    insert into public.setlist_roster_members (team_id, display_name, auth_user_id)
      values (p_team_id, btrim(p_display_name), p_auth_user_id) returning * into v_member;
  else
    update public.setlist_roster_members
      set team_id = p_team_id, display_name = btrim(p_display_name), auth_user_id = p_auth_user_id
      where id = p_member_id returning * into v_member;
  end if;
  if not found then raise exception 'Roster member not found'; end if;
  return v_member;
end;
$$;

revoke all on function public.admin_save_setlist_roster_member(uuid, text, uuid, uuid) from public, anon;
grant execute on function public.admin_save_setlist_roster_member(uuid, text, uuid, uuid) to authenticated;

commit;
