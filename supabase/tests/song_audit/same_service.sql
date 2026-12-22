-- Requires fixture.sql in the same disposable transaction.
do $$
begin
  begin
    insert into public.setlist_items(setlist_id, section, position, song_id, service_key, entered_by)
      values (pg_temp.audit_id(6), 'worship', 1, pg_temp.audit_id(8), 'A', pg_temp.audit_id(1));
    raise exception 'Repeated song accepted';
  exception when unique_violation then
    if sqlerrm <> 'SONG_ALREADY_IN_SETLIST' then raise; end if;
  end;
  insert into public.songs(id, title) values (pg_temp.audit_id(35), 'Audit Song');
  insert into public.setlist_items(setlist_id, section, position, song_id, entered_by)
    values (pg_temp.audit_id(6), 'worship', 1, pg_temp.audit_id(35), pg_temp.audit_id(1));
  begin
    update public.setlist_items set song_id = pg_temp.audit_id(8)
      where setlist_id = pg_temp.audit_id(6) and section = 'worship';
    raise exception 'Correction introduced a repeated song';
  exception when unique_violation then
    if sqlerrm <> 'SONG_ALREADY_IN_SETLIST' then raise; end if;
  end;
end;
$$;
