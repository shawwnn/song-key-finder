begin;

-- Archived setlists remain available to audit history, while only active
-- setlists reserve a team/date combination.
drop index public.setlists_team_service_date_key;
create unique index setlists_team_service_date_key
  on public.setlists(team_id, service_date) where deleted_at is null;

create or replace function public.ensure_current_shared_setlist(p_actor uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_date date := private.active_setlist_service_date(now());
  v_team uuid;
  v_count integer;
  v_list public.setlists;
  v_created_id uuid;
begin
  if p_actor is null or not exists (select 1 from auth.users where id = p_actor) then
    raise exception using errcode = '42501', message = 'Invalid actor';
  end if;
  perform pg_advisory_xact_lock(719202612190002::bigint);
  select count(*) into v_count from public.setlist_teams;
  if v_count > 1 then
    raise exception using errcode = '22023', message = 'Multiple setlist teams require review';
  elsif v_count = 0 then
    insert into public.setlist_teams(name) values ('Worship Team') returning id into v_team;
  else
    select id into v_team from public.setlist_teams limit 1;
  end if;
  insert into public.setlists(team_id, service_date) values (v_team, v_date)
    on conflict (team_id, service_date) where deleted_at is null do nothing
    returning id into v_created_id;
  select * into v_list from public.setlists
    where team_id = v_team and service_date = v_date and deleted_at is null;
  if v_created_id is not null then
    insert into public.setlist_changes(setlist_id, change_kind, changed_field, next_value, changed_by)
      values (v_created_id, 'planning', 'setlist', 'created', p_actor);
  end if;
  return public.shared_setlist_week_context() || jsonb_build_object('setlist_id', v_list.id);
end;
$$;

revoke all on function public.ensure_current_shared_setlist(uuid) from public, anon, authenticated;
grant execute on function public.ensure_current_shared_setlist(uuid) to service_role;

commit;
