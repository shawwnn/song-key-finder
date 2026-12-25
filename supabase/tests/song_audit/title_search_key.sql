-- Run as the migration owner in a disposable database.
do $$
begin
  if private.song_title_key(E'  Amazing\t Grace  ') <> 'amazing grace'
    or private.song_title_key('Grace!') = private.song_title_key('Grace') then
    raise exception 'Title search normalization failed';
  end if;
end;
$$;
