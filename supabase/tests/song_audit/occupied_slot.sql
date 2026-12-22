-- Requires fixture.sql in the same disposable transaction.
do $$
declare
  v_item public.setlist_items;
begin
  select * into v_item from public.setlist_items where id = pg_temp.audit_id(9);
  perform private.check_occupied_setlist_slot(v_item, null, ' audit  song ', null, null, null, null);
  begin
    perform private.check_occupied_setlist_slot(v_item, pg_temp.audit_id(99), null, null, null, null, null);
    raise exception 'Different song accepted';
  exception when raise_exception then
    if sqlerrm <> 'SETLIST_SLOT_OCCUPIED' then raise; end if;
  end;
end;
$$;
