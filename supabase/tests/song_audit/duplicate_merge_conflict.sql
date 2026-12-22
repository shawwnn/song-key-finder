insert into public.songs(id, title) values (pg_temp.audit_id(40), 'Audit Song');
insert into public.setlist_items(id, setlist_id, section, position, song_id, entered_by)
  values (pg_temp.audit_id(41), pg_temp.audit_id(6), 'worship', 2, pg_temp.audit_id(40), pg_temp.audit_id(1));
set local role authenticated;
select set_config('request.jwt.claim.sub', pg_temp.audit_id(3)::text, true);
do $$
declare c uuid; token text;
begin
  select concern_id into c from public.admin_read_song_duplicates(0) where song_b = pg_temp.audit_id(40);
  token := public.admin_song_duplicate_preview(c)->>'token';
  begin
    perform public.admin_merge_songs(c, pg_temp.audit_id(8), token);
    raise exception 'Conflict was merged';
  exception when raise_exception then
    if sqlerrm <> 'MERGE_SERVICE_CONFLICT' then raise; end if;
  end;
end;
$$;
reset role;
do $$ begin
  if not exists (select 1 from public.songs where id = pg_temp.audit_id(40) and merged_into is null) then
    raise exception 'Blocked merge changed source'; end if;
end; $$;
