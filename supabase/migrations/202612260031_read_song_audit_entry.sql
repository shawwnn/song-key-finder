create function public.admin_read_song_audit_entry(p_audit uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare v_snapshot jsonb;
begin
  perform private.require_song_admin();
  select snapshot into v_snapshot from public.song_duplicate_audit where id = p_audit;
  if not found then raise exception 'Audit entry not found'; end if;
  return v_snapshot;
end;
$$;
revoke all on function public.admin_read_song_audit_entry(uuid) from public, anon;
grant execute on function public.admin_read_song_audit_entry(uuid) to authenticated;
