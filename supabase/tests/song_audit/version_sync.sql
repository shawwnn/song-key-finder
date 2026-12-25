-- Requires fixture.sql in the same disposable transaction.
insert into public.song_versions(id, song_id, service_key, youtube_url, artist)
  values (pg_temp.audit_id(30), pg_temp.audit_id(8), 'G', 'https://youtu.be/abcdefghijk', 'Artist');
insert into public.songs(id, title) values (pg_temp.audit_id(31), 'Other');
insert into public.song_versions(id, song_id) values (pg_temp.audit_id(32), pg_temp.audit_id(31));

do $$
declare
  v_id uuid;
begin
  update public.setlist_items set song_version_id = pg_temp.audit_id(30) where id = pg_temp.audit_id(9);
  if not exists (
    select 1 from public.setlist_items where id = pg_temp.audit_id(9)
      and service_key = 'G' and youtube_url = 'https://youtu.be/abcdefghijk'
  ) then raise exception 'Selected version details were not copied'; end if;

  update public.setlist_items set service_key = 'A' where id = pg_temp.audit_id(9);
  select song_version_id into v_id from public.setlist_items where id = pg_temp.audit_id(9);
  if v_id = pg_temp.audit_id(30) or not exists (
    select 1 from public.song_versions where id = v_id and service_key = 'A' and artist = 'Artist'
  ) then raise exception 'Edited version was not preserved separately'; end if;

  begin
    update public.setlist_items set song_version_id = pg_temp.audit_id(32) where id = pg_temp.audit_id(9);
    raise exception 'Foreign song version accepted';
  exception when raise_exception then
    if sqlerrm <> 'Song version does not belong to song' then raise; end if;
  end;
end;
$$;
