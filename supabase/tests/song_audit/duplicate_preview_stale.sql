insert into public.songs(id, title) values (pg_temp.audit_id(40), 'Audit Song');
select set_config('request.jwt.claim.sub', pg_temp.audit_id(3)::text, true);
do $$
declare c uuid; token text;
begin
  select concern_id into c from public.admin_read_song_duplicates(0);
  token := public.admin_song_duplicate_preview(c)->>'token';
  update public.setlists set service_date = current_date + 1 where id = pg_temp.audit_id(6);
  begin
    perform public.admin_merge_songs(c, pg_temp.audit_id(8), token);
    raise exception 'Changed service context accepted';
  exception when raise_exception then
    if sqlerrm <> 'MERGE_PREVIEW_CHANGED' then raise; end if;
  end;
end;
$$;
