begin;
create index community_audit_anonymized_idx on private.community_audit(anonymized_at)
  where anonymized_at is not null;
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
