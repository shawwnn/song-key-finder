begin;

alter table public.setlists
  add column service_type text not null default 'sunday_celebration'
    check (service_type in ('sunday_celebration', 'devotional', 'midweek_service',
      'church_anniversary', 'gimik_anniversary', 'convention', 'thanksgiving', 'declaration_night', 'others')),
  add column custom_service_label text,
  add constraint setlists_custom_service_label_check check (
    (service_type = 'others' and custom_service_label is not null
      and char_length(btrim(custom_service_label)) between 1 and 100)
    or (service_type <> 'others' and custom_service_label is null)
  );

create index setlists_team_service_date_idx on public.setlists (team_id, service_date);

create policy "Admins can read setlists" on public.setlists for select to authenticated
  using ((select private.is_saved_song_admin()));
create policy "Admins can read setlist rosters" on public.setlist_roster_members for select to authenticated
  using ((select private.is_saved_song_admin()));

create function public.admin_list_service_teams()
returns table (id uuid, name text)
language sql stable security definer set search_path = public, private as $$
  select team.id, team.name from public.setlist_teams as team
  where (select private.is_saved_song_admin()) order by team.name;
$$;

create function public.admin_create_service_setlist(
  p_team_id uuid, p_service_date date, p_service_type text default 'sunday_celebration',
  p_custom_label text default null
) returns uuid
language plpgsql security definer set search_path = public, private as $$
declare v_id uuid;
begin
  if not (select private.is_saved_song_admin()) then raise exception 'Admin access required'; end if;
  if p_service_date is null or not exists (select 1 from public.setlist_teams where id = p_team_id) then
    raise exception 'A valid team and service date are required';
  end if;
  insert into public.setlists (team_id, service_date, service_type, custom_service_label)
    values (p_team_id, p_service_date, p_service_type,
      case when p_service_type = 'others' then nullif(btrim(p_custom_label), '') else null end)
    returning id into v_id;
  return v_id;
end;
$$;

revoke all on function public.admin_list_service_teams() from public, anon;
revoke all on function public.admin_create_service_setlist(uuid, date, text, text) from public, anon;
grant execute on function public.admin_list_service_teams() to authenticated;
grant execute on function public.admin_create_service_setlist(uuid, date, text, text) to authenticated;

commit;
