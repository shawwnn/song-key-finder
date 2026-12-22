set local role authenticated;
select set_config('request.jwt.claim.sub', pg_temp.audit_id(1)::text, true);
do $$ begin
  begin
    perform public.admin_correct_song_leader(pg_temp.audit_id(6), pg_temp.audit_id(9), pg_temp.audit_id(11), null);
    raise exception 'Member corrected a leader';
  exception when insufficient_privilege then null;
  end;
end; $$;
select set_config('request.jwt.claim.sub', pg_temp.audit_id(3)::text, true);
do $$ begin
  perform public.admin_correct_song_leader(pg_temp.audit_id(6), pg_temp.audit_id(9), pg_temp.audit_id(11), 'Reviewed');
end; $$;
reset role;
do $$ begin
  if not exists (select 1 from public.setlist_changes where setlist_item_id = pg_temp.audit_id(9)
      and changed_field = 'song_leader' and next_value = pg_temp.audit_id(11)::text)
    then raise exception 'Correction audit missing'; end if;
end; $$;
