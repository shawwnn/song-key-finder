create function private.sync_setlist_song_version() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_version public.song_versions;
  v_artist text;
  v_explicit boolean := new.song_version_id is not null;
begin
  if tg_op = 'UPDATE' then
    v_explicit := new.song_version_id is distinct from old.song_version_id and new.song_version_id is not null;
    if old.song_id = new.song_id then
      select artist into v_artist from public.song_versions where id = old.song_version_id;
    end if;
  end if;

  if v_explicit then
    select * into v_version from public.song_versions
      where id = new.song_version_id and song_id = new.song_id;
    if not found then raise exception 'Song version does not belong to song'; end if;
    new.service_key := v_version.service_key;
    new.youtube_url := v_version.youtube_url;
  else
    new.service_key := nullif(btrim(new.service_key), '');
    new.youtube_url := nullif(btrim(new.youtube_url), '');
    new.song_version_id := private.ensure_song_version(new.song_id, new.service_key, new.youtube_url, v_artist);
  end if;
  return new;
end;
$$;

revoke all on function private.sync_setlist_song_version() from public, anon, authenticated;
create trigger sync_setlist_song_version
  before insert or update of song_id, song_version_id, service_key, youtube_url on public.setlist_items
  for each row execute function private.sync_setlist_song_version();
