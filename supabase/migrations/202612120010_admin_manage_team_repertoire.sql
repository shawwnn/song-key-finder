begin;

create or replace function public.admin_set_team_repertoire(
  p_team_id uuid, p_song_id uuid, p_include boolean
) returns void
language plpgsql security definer set search_path = public, private
as $$
begin
  if not (select private.is_saved_song_admin()) then raise exception 'Admin access required'; end if;
  if not exists (select 1 from public.setlist_teams where id = p_team_id) then raise exception 'Team not found'; end if;
  if not exists (select 1 from public.songs where id = p_song_id) then raise exception 'Song not found'; end if;
  if p_include then
    insert into public.team_repertoire (team_id, song_id, added_by)
      values (p_team_id, p_song_id, auth.uid()) on conflict do nothing;
  else
    delete from public.team_repertoire where team_id = p_team_id and song_id = p_song_id;
  end if;
end;
$$;

revoke all on function public.admin_set_team_repertoire(uuid, uuid, boolean) from public, anon;
grant execute on function public.admin_set_team_repertoire(uuid, uuid, boolean) to authenticated;

commit;
