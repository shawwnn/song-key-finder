insert into public.songs(id, title) values
  (pg_temp.audit_id(40), 'Goodness of God'), (pg_temp.audit_id(41), 'Goodness of God'),
  (pg_temp.audit_id(42), 'G');
set local role authenticated;
select set_config('request.jwt.claim.sub', pg_temp.audit_id(1)::text, true);
do $$
begin
  if (select count(*) from public.search_setlist_songs(pg_temp.audit_id(6), ' goodness  OF god ')
      where match_kind = 'exact') <> 2 then raise exception 'Exact matches lost'; end if;
  if not exists (select 1 from public.search_setlist_songs(pg_temp.audit_id(6), 'goodnes of god')
      where song_id = pg_temp.audit_id(40)) then raise exception 'Typo suggestion missing'; end if;
  if (select count(*) from public.search_setlist_songs(pg_temp.audit_id(6), 'g')) <> 1 then
    raise exception 'Single-character exact title failed';
  end if;
  begin
    perform public.search_setlist_songs(pg_temp.audit_id(7), 'Audit');
    raise exception 'Cross-team search allowed';
  exception when insufficient_privilege then null;
  end;
end;
$$;
reset role;
