-- The application server verifies approved accounts before using service_role.
-- Ordinary authenticated callers retain the existing team membership check.
create or replace function private.require_setlist_team(p_setlist uuid) returns uuid
language plpgsql stable set search_path = '' as $$
declare v_team uuid;
begin
  if current_setting('role', true) = 'service_role' then
    select team_id into v_team from public.setlists where id = p_setlist and deleted_at is null;
  else
    select lists.team_id into v_team from public.setlists as lists
      join public.setlist_team_members as members on members.team_id = lists.team_id
      where lists.id = p_setlist and members.user_id = auth.uid() and lists.deleted_at is null;
  end if;
  if not found then raise exception using errcode = '42501', message = 'SETLIST_ACCESS_DENIED'; end if;
  return v_team;
end;
$$;

grant execute on function public.search_setlist_songs(uuid, text),
  public.match_setlist_song_version(uuid, text, text, text),
  public.read_setlist_song_previews_with_leader(uuid, uuid[]),
  public.read_setlist_song_history_with_leader(uuid, uuid, integer, integer),
  public.read_setlist_song_leaders(uuid) to service_role;
