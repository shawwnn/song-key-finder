begin;

create or replace function public.admin_save_setlist_roster_member_by_email(
  p_team_id uuid, p_display_name text, p_auth_email text, p_member_id uuid default null
) returns public.setlist_roster_members
language plpgsql security definer set search_path = public, private
as $$
declare
  v_auth_user_id uuid;
begin
  if not (select private.is_saved_song_admin()) then raise exception 'Admin access required'; end if;
  select id into v_auth_user_id from auth.users
    where lower(email) = lower(btrim(p_auth_email)) limit 1;
  if not found then raise exception 'Auth user not found'; end if;
  return public.admin_save_setlist_roster_member(
    p_team_id, p_display_name, v_auth_user_id, p_member_id
  );
end;
$$;

revoke all on function public.admin_save_setlist_roster_member_by_email(uuid, text, text, uuid) from public, anon;
grant execute on function public.admin_save_setlist_roster_member_by_email(uuid, text, text, uuid) to authenticated;

commit;
