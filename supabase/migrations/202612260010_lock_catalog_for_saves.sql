create or replace function private.lock_editable_setlist(p_setlist uuid) returns void
language plpgsql set search_path = '' as $$
declare
  v_date date;
begin
  perform pg_advisory_xact_lock_shared(260026, 1);
  select lists.service_date into v_date from public.setlists as lists
  join public.setlist_team_members as members on members.team_id = lists.team_id
  where lists.id = p_setlist and members.user_id = auth.uid()
  for update of lists;
  if not found then raise exception using errcode = '42501', message = 'SETLIST_ACCESS_DENIED'; end if;
  if v_date < current_date then raise exception using errcode = '42501', message = 'ADMIN_CORRECTION_REQUIRED'; end if;
end;
$$;

revoke all on function private.lock_editable_setlist(uuid) from public, anon, authenticated;
