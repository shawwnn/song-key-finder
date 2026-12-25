-- Legacy implementation checks run as the database owner with a simulated actor.
update public.setlists set service_date = private.active_setlist_service_date(now()) - 14 where id = pg_temp.audit_id(7);
select set_config('request.jwt.claim.sub', pg_temp.audit_id(1)::text, true);
do $$ begin
  perform public.update_setlist_song_leader(pg_temp.audit_id(6), pg_temp.audit_id(9), 'manual', pg_temp.audit_id(11));
  begin
    perform public.update_setlist_song_leader(pg_temp.audit_id(6), pg_temp.audit_id(9), 'manual', pg_temp.audit_id(12));
    raise exception 'Cross-team selection accepted';
  exception when raise_exception then
    if sqlerrm <> 'Song Leader must belong to the setlist team' then raise; end if;
  end;
  begin
    perform public.update_setlist_song_leader(pg_temp.audit_id(7), pg_temp.audit_id(10), 'manual', null);
    raise exception 'Other team edited';
  exception when insufficient_privilege then null;
  end;
end; $$;
select set_config('request.jwt.claim.sub', pg_temp.audit_id(2)::text, true);
do $$ begin
  begin
    perform public.update_setlist_song_leader(pg_temp.audit_id(7), pg_temp.audit_id(10), 'manual', null);
    raise exception 'Past week edited';
  exception when insufficient_privilege then
    if sqlerrm <> 'ADMIN_CORRECTION_REQUIRED' then raise; end if;
  end;
end; $$;
