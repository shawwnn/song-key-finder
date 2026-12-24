begin;
create function private.community_anonymize_audit() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if old.actor_id is not null and new.actor_id is null then
    new.anonymized_at := now();
    new.detail := '{}';
  end if;
  return new;
end;
$$;
revoke all on function private.community_anonymize_audit() from public, anon, authenticated;
create trigger community_anonymize_audit before update of actor_id on private.community_audit
  for each row execute function private.community_anonymize_audit();
commit;
