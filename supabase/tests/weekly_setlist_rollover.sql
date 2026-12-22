-- Run after all migrations on an isolated database. Fixtures are rolled back.
begin;
do $$
declare
  editor uuid := '00000000-0000-4000-8000-000000000011';
  admin_id uuid := '00000000-0000-4000-8000-000000000012';
  team uuid := '00000000-0000-4000-8000-000000000013';
  active_id uuid;
  past_id uuid;
  future_id uuid;
  active_date date := private.active_setlist_service_date(now());
  result jsonb;
begin
  if private.active_setlist_service_date('2026-12-20 22:59:59+08') <> date '2026-12-20'
    or private.active_setlist_service_date('2026-12-20 23:00:00+08') <> date '2026-12-27'
    or private.active_setlist_service_date('2026-12-20 15:00:00+00') <> date '2026-12-27'
    or private.active_setlist_service_date('2026-12-21 00:00:00+08') <> date '2026-12-27'
    or private.active_setlist_service_date('2026-12-27 23:00:00+08') <> date '2027-01-03'
    or private.active_setlist_service_date('2026-12-31 12:00:00+08') <> date '2027-01-03'
    or private.active_setlist_service_date('2027-01-01 00:00:00+08') <> date '2027-01-03'
    or private.active_setlist_service_date('2027-01-03 22:59:59+08') <> date '2027-01-03'
    or private.active_setlist_service_date('2027-01-03 23:00:00+08') <> date '2027-01-10' then
    raise exception 'Philippine cutoff calculation failed';
  end if;

  insert into auth.users(id, email) values (editor, 'editor@example.invalid'), (admin_id, 'admin@example.invalid');
  insert into public.saved_song_admins(user_id) values (admin_id);
  insert into public.setlist_teams(id, name) values (team, 'Shared team');
  insert into public.setlists(team_id, service_date) values (team, active_date - 7) returning id into past_id;
  insert into public.setlists(team_id, service_date) values (team, active_date + 7) returning id into future_id;

  result := public.ensure_current_shared_setlist(editor);
  active_id := (result->>'setlist_id')::uuid;
  if (result->>'active_service_date')::date <> active_date or active_id is null then
    raise exception 'Current week was not created';
  end if;
  if (public.ensure_current_shared_setlist(editor)->>'setlist_id')::uuid <> active_id then
    raise exception 'Repeated access created another week';
  end if;

  result := public.edit_shared_setlist_with_week_access(editor, active_id, 'song', 'praise', 1::smallint, 'Current song', null, false);
  if result->>'status' <> 'saved' then raise exception 'Current edit failed: %', result; end if;
  if (public.ensure_current_shared_setlist(editor)->>'setlist_id')::uuid <> active_id
    or not exists (select 1 from public.setlist_items where setlist_id = active_id) then
    raise exception 'Existing current entries were lost';
  end if;
  if (select count(*) from public.setlist_changes where setlist_id = active_id
    and changed_field = 'setlist' and next_value = 'created' and changed_by = editor) <> 1 then
    raise exception 'Week creation audit missing or duplicated';
  end if;

  begin
    perform public.edit_shared_setlist_with_week_access(editor, past_id, 'song', 'worship', 1::smallint, 'Late song', null, false);
    raise exception 'Non-admin past edit was allowed';
  exception when insufficient_privilege then null;
  end;
  result := public.edit_shared_setlist_with_week_access(admin_id, past_id, 'song', 'worship', 1::smallint, 'Corrected song', null, false);
  if result->>'status' <> 'saved' or not exists (
    select 1 from public.setlist_changes where setlist_id = past_id and change_kind = 'correction' and changed_by = admin_id
  ) then raise exception 'Admin correction was not audited'; end if;
  begin
    perform public.edit_shared_setlist_with_week_access(editor, past_id, 'setlist', null, null, null, null, false);
    raise exception 'Non-admin deletion was allowed';
  exception when insufficient_privilege then null;
  end;
  begin
    perform public.edit_shared_setlist_with_week_access(editor, active_id, 'service_date', null, null,
      (active_date - 7)::text, active_date::text, false);
    raise exception 'Non-admin date change was allowed';
  exception when insufficient_privilege then null;
  end;
  begin
    perform public.edit_shared_setlist_with_week_access(editor, future_id, 'song', 'praise', 1::smallint, 'Early song', null, false);
    raise exception 'Future edit was allowed';
  exception when insufficient_privilege then null;
  end;
  begin
    perform public.edit_shared_setlist_with_week_access(admin_id, active_id, 'setlist', null, null, null, null, false);
    raise exception 'Active week deletion was allowed';
  exception when invalid_parameter_value then null;
  end;
  if has_function_privilege('authenticated',
    'public.edit_shared_setlist_with_week_access(uuid,uuid,text,text,smallint,text,text,boolean)', 'execute')
    or has_function_privilege('service_role',
    'public.edit_shared_setlist(uuid,uuid,text,text,smallint,text,text,boolean)', 'execute') then
    raise exception 'Unguarded write path remains available';
  end if;
end;
$$;
rollback;
