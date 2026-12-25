-- Requires fixture.sql in the same disposable transaction.
set local role authenticated;
select set_config('request.jwt.claim.sub', pg_temp.audit_id(1)::text, true);

do $$
begin
  begin
    insert into public.songs(title) values ('Bypass');
    raise exception 'Direct song insert allowed';
  exception when insufficient_privilege then null;
  end;
  begin
    update public.setlist_items set service_key = 'A' where id = pg_temp.audit_id(9);
    raise exception 'Direct slot update allowed';
  exception when insufficient_privilege then null;
  end;
  begin
    perform public.update_setlist_song_details(pg_temp.audit_id(6), 'praise', 1::smallint, 'G', null, true, false);
    raise exception 'Legacy song write allowed';
  exception when insufficient_privilege then null;
  end;
end;
$$;
reset role;
