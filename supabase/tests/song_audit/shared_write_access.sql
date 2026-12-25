update public.setlists set service_date = private.active_setlist_service_date(now())
  where id = pg_temp.audit_id(6);
select private.lock_shared_song_setlist(pg_temp.audit_id(1), pg_temp.audit_id(6));
update public.setlists set service_date = private.active_setlist_service_date(now()) - 7
  where id = pg_temp.audit_id(6);
do $$
begin
  begin
    perform private.lock_shared_song_setlist(pg_temp.audit_id(1), pg_temp.audit_id(6));
    raise exception 'Past edit unexpectedly allowed';
  exception when insufficient_privilege then null;
  end;
  perform private.lock_shared_song_setlist(pg_temp.audit_id(3), pg_temp.audit_id(6));
  begin
    perform private.lock_shared_song_setlist(null, pg_temp.audit_id(6));
    raise exception 'Missing actor unexpectedly allowed';
  exception when insufficient_privilege then null;
  end;
end;
$$;
