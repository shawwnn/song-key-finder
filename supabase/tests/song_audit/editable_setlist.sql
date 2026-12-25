-- Run as the migration owner with simulated claims in a disposable database.
select set_config('request.jwt.claim.sub', pg_temp.audit_id(1)::text, true);
select private.lock_editable_setlist(pg_temp.audit_id(6));
do $$
begin
  begin
    perform private.lock_editable_setlist(pg_temp.audit_id(7));
    raise exception 'Foreign setlist was editable';
  exception when insufficient_privilege then null;
  end;
  update public.setlists set service_date = private.active_setlist_service_date(now()) - 14 where id = pg_temp.audit_id(6);
  begin
    perform private.lock_editable_setlist(pg_temp.audit_id(6));
    raise exception 'Past setlist was editable';
  exception when insufficient_privilege then
    if sqlerrm <> 'ADMIN_CORRECTION_REQUIRED' then raise; end if;
  end;
end;
$$;
