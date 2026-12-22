-- Legacy implementation checks run as the database owner with a simulated actor.
-- Requires fixture.sql in the same disposable transaction.
select set_config('request.jwt.claim.sub', pg_temp.audit_id(3)::text, true);

do $$
declare
  v_change public.setlist_changes;
begin
  select * into v_change from public.admin_apply_setlist_item_correction(
    pg_temp.audit_id(6), 'praise', 1::smallint, 'key', 'fabricated', 'G', null
  );
  if v_change.previous_value is not null or v_change.next_value <> 'G' then
    raise exception 'Detail audit values are incorrect';
  end if;

  select * into v_change from public.admin_apply_setlist_identity_correction(
    pg_temp.audit_id(6), 'praise', 1::smallint, 'singer',
    'fabricated', 'fabricated', pg_temp.audit_id(11), null
  );
  if v_change.previous_value is not null or v_change.next_value <> pg_temp.audit_id(11)::text then
    raise exception 'Identity audit values are incorrect';
  end if;
end;
$$;
