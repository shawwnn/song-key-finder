create function public.admin_read_song_audit(p_offset integer) returns table(
  audit_id uuid, concern_id uuid, action text, occurred_at timestamptz, recovery_requested boolean
) language plpgsql stable security definer set search_path = '' as $$
begin
  perform private.require_song_admin();
  if p_offset is null or p_offset < 0 then raise exception 'Invalid page'; end if;
  return query select a.id, a.concern_id, a.action, a.occurred_at, exists (
    select 1 from public.song_duplicate_audit as r where r.action = 'recovery_requested'
      and r.snapshot->>'merge_audit_id' = a.id::text
  ) from public.song_duplicate_audit as a order by a.occurred_at desc, a.id desc limit 50 offset p_offset;
end;
$$;
revoke all on function public.admin_read_song_audit(integer) from public, anon;
grant execute on function public.admin_read_song_audit(integer) to authenticated;
