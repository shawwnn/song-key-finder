-- Only the verified application server may supply the actor to the shared writer.
create function private.lock_shared_song_setlist(p_actor uuid, p_setlist uuid) returns public.setlists
language plpgsql set search_path = '' as $$
declare
  v_list public.setlists;
  v_active date := private.active_setlist_service_date(now());
  v_admin boolean;
begin
  if p_actor is null or not exists (select 1 from auth.users where id = p_actor) then
    raise exception using errcode = '42501', message = 'Invalid actor';
  end if;
  perform pg_advisory_xact_lock_shared(260026, 1);
  select * into v_list from public.setlists where id = p_setlist and deleted_at is null for update;
  if not found then raise exception using errcode = '42501', message = 'Setlist unavailable'; end if;
  select exists (select 1 from public.saved_song_admins
    where user_id = p_actor and role::text = 'admin' and revoked_at is null) into v_admin;
  if v_list.service_type = 'sunday_celebration' then
    if v_list.service_date > v_active or (v_list.service_date < v_active and not v_admin) then
      raise exception using errcode = '42501', message = 'Week editing forbidden';
    end if;
  elsif (v_list.service_date < v_active - 6 or v_list.service_date > v_active) and not v_admin then
    raise exception using errcode = '42501', message = 'Week editing forbidden';
  end if;
  return v_list;
end;
$$;
revoke all on function private.lock_shared_song_setlist(uuid, uuid) from public, anon, authenticated;
