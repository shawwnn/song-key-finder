begin;

-- Service creation is audited and restricted to the verified server actor.
create function public.create_shared_service_setlist(
  p_actor uuid, p_team_id uuid, p_service_date date, p_service_type text, p_custom_label text
) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_id uuid;
begin
  if not exists (select 1 from public.saved_song_admins
    where user_id = p_actor and role::text = 'admin' and revoked_at is null) then
    raise exception using errcode = '42501', message = 'Admin access required';
  end if;
  if p_service_date is null or not exists (select 1 from public.setlist_teams where id = p_team_id) then
    raise exception using errcode = '22023', message = 'Invalid service';
  end if;
  insert into public.setlists(team_id, service_date, service_type, custom_service_label)
    values (p_team_id, p_service_date, p_service_type,
      case when p_service_type = 'others' then nullif(btrim(p_custom_label), '') else null end)
    returning id into v_id;
  insert into public.setlist_changes(setlist_id, change_kind, changed_field, next_value, changed_by)
    values (v_id, 'planning', 'setlist', 'created', p_actor);
  return v_id;
end;
$$;

-- Keep the existing Sunday rules and allow shared planning for additional
-- services in the active service week. Admins can plan future additional services.
create or replace function public.edit_shared_setlist_with_week_access(
  p_actor uuid, p_setlist_id uuid, p_field text, p_section text,
  p_position smallint, p_value text, p_expected text, p_confirmed boolean
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_list public.setlists;
  v_active date := private.active_setlist_service_date(now());
  v_admin boolean;
  v_result jsonb;
begin
  select * into v_list from public.setlists where id = p_setlist_id for update;
  if not found or v_list.deleted_at is not null then return jsonb_build_object('status', 'conflict'); end if;
  select exists (select 1 from public.saved_song_admins
    where user_id = p_actor and role::text = 'admin' and revoked_at is null) into v_admin;
  if v_list.service_type = 'sunday_celebration' then
    if v_list.service_date > v_active then
      raise exception using errcode = '42501', message = 'Future week editing is unavailable';
    end if;
    if (v_list.service_date < v_active or p_field = 'service_date') and not v_admin then
      raise exception using errcode = '42501', message = 'Admin required';
    end if;
    if p_field = 'setlist' and v_list.service_date = v_active then
      raise exception using errcode = '22023', message = 'The active week cannot be deleted';
    end if;
    if p_field = 'service_date' and p_value::date > v_active then
      raise exception using errcode = '22023', message = 'Future week editing is unavailable';
    end if;
  else
    if (v_list.service_date < v_active - 6 or v_list.service_date > v_active
      or p_field in ('service_date', 'setlist')) and not v_admin then
      raise exception using errcode = '42501', message = 'Admin required';
    end if;
  end if;
  v_result := public.edit_shared_setlist(p_actor, p_setlist_id, p_field, p_section,
    p_position, p_value, p_expected, p_confirmed);
  if v_result->>'status' = 'saved' and v_list.service_date < v_active
    and (v_list.service_type = 'sunday_celebration' or v_list.service_date < v_active - 6) then
    update public.setlist_changes set change_kind = 'correction'
      where setlist_id = p_setlist_id and changed_by = p_actor and changed_at = now()
        and change_kind = 'planning';
  end if;
  return v_result;
end;
$$;

revoke all on function public.create_shared_service_setlist(uuid, uuid, date, text, text)
  from public, anon, authenticated;
grant execute on function public.create_shared_service_setlist(uuid, uuid, date, text, text) to service_role;
revoke execute on function public.admin_create_service_setlist(uuid, date, text, text) from authenticated;
commit;
