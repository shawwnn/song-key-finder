begin;

-- Past weeks are editable only by admins. Current lineup fields remain shared.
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
  if v_list.service_date > v_active then
    raise exception using errcode = '42501', message = 'Future week editing is unavailable';
  end if;
  if (v_list.service_date < v_active or p_field = 'service_date') and not v_admin then
    raise exception using errcode = '42501', message = 'Admin required for past weeks or date changes';
  end if;
  if p_field = 'setlist' and v_list.service_date = v_active then
    raise exception using errcode = '22023', message = 'The active week cannot be deleted';
  end if;
  if p_field = 'service_date' then
    if p_value::date > v_active then
      raise exception using errcode = '22023', message = 'Future week editing is unavailable';
    end if;
  end if;
  v_result := public.edit_shared_setlist(p_actor, p_setlist_id, p_field, p_section,
    p_position, p_value, p_expected, p_confirmed);
  if v_result->>'status' = 'saved' and v_list.service_date < v_active then
    update public.setlist_changes set change_kind = 'correction'
      where setlist_id = p_setlist_id and changed_by = p_actor and changed_at = now()
        and change_kind = 'planning';
  end if;
  return v_result;
end;
$$;

revoke all on function public.edit_shared_setlist_with_week_access(
  uuid, uuid, text, text, smallint, text, text, boolean
) from public, anon, authenticated;
grant execute on function public.edit_shared_setlist_with_week_access(
  uuid, uuid, text, text, smallint, text, text, boolean
) to service_role;

commit;
