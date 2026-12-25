-- Requires fixture.sql in the same disposable transaction.
do $$
declare
  v_id uuid;
begin
  v_id := private.ensure_song_version(pg_temp.audit_id(8), ' G ', 'https://youtu.be/abcdefghijk', 'Artist');
  if v_id <> private.ensure_song_version(pg_temp.audit_id(8), 'G',
    'https://www.youtube.com/watch?v=abcdefghijk', 'artist') then
    raise exception 'Equivalent version was duplicated';
  end if;
  if v_id = private.ensure_song_version(pg_temp.audit_id(8), 'A', null, null) then
    raise exception 'Different version was merged';
  end if;
end;
$$;
