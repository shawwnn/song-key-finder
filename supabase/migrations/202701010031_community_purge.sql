begin;
create function private.community_purge_audit() returns bigint
language plpgsql security definer set search_path = '' as $$
declare removed bigint;
begin
  delete from private.community_audit where anonymized_at <= now() - interval '90 days';
  get diagnostics removed = row_count;
  return removed;
end;
$$;
revoke all on function private.community_purge_audit() from public, anon, authenticated;
commit;
