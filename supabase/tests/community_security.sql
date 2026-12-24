-- Run after community_identity.sql in the same transaction.
do $$
declare removed bigint;
begin
  if jsonb_array_length(public.admin_community_history(pg_temp.cid(5))) = 0 then
    raise exception 'Admin history missing';
  end if;
  if has_table_privilege('authenticated', 'private.community_confirmations', 'INSERT') then
    raise exception 'Direct confirmation writes allowed';
  end if;
  if has_function_privilege('anon', 'public.confirm_community_key(uuid,uuid)', 'EXECUTE') then
    raise exception 'Anonymous confirmation allowed';
  end if;
  update private.community_audit set anonymized_at = now() - interval '91 days'
    where actor_id is null and anonymized_at is not null;
  removed := private.community_purge_audit();
  if removed = 0 then raise exception 'Expired audit was not purged'; end if;
end;
$$;
update private.app_access_settings set enforced = true where singleton;
set local role authenticated;
select set_config('request.jwt.claim.sub', pg_temp.cid(4)::text, true);
select public.read_community_verification(array[pg_temp.cid(5)]);
select set_config('request.jwt.claim.sub', pg_temp.cid(99)::text, true);
do $$
declare denied boolean := false;
begin
  begin
    perform public.read_community_verification(array[pg_temp.cid(5)]);
  exception when insufficient_privilege then denied := true; end;
  if not denied then raise exception 'Unapproved user could read'; end if;
end;
$$;
reset role;
