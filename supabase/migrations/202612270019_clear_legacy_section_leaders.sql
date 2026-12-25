begin;

create or replace function public.admin_assign_setlist_leaders(
  p_setlist_id uuid, p_praise_member_id uuid default null, p_worship_member_id uuid default null
) returns public.setlists
language plpgsql security definer set search_path = public, private
as $$
declare
  v_team_id uuid;
  v_setlist public.setlists;
begin
  if not (select private.is_saved_song_admin()) then raise exception 'Admin access required'; end if;
  select team_id into v_team_id from public.setlists where id = p_setlist_id;
  if not found then raise exception 'Setlist not found'; end if;
  if p_praise_member_id is not null and not exists (
    select 1 from public.setlist_roster_members where id = p_praise_member_id and team_id = v_team_id
  ) then raise exception 'Praise leader not found'; end if;
  if p_worship_member_id is not null and not exists (
    select 1 from public.setlist_roster_members where id = p_worship_member_id and team_id = v_team_id
  ) then raise exception 'Worship leader not found'; end if;
  update public.setlists set praise_leader_id = null, worship_leader_id = null,
    praise_leader_member_id = p_praise_member_id,
    worship_leader_member_id = p_worship_member_id
    where id = p_setlist_id returning * into v_setlist;
  return v_setlist;
end;
$$;

revoke all on function public.admin_assign_setlist_leaders(uuid, uuid, uuid) from public, anon;
grant execute on function public.admin_assign_setlist_leaders(uuid, uuid, uuid) to authenticated;

commit;
