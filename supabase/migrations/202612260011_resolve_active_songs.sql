create or replace function private.resolve_setlist_song(p_song uuid, p_title text, p_create_new boolean) returns uuid
language plpgsql set search_path = '' as $$
declare
  v_title text := btrim(p_title);
  v_matches uuid[];
  v_id uuid;
begin
  if p_song is not null then
    if p_create_new or not exists (select 1 from public.songs where id = p_song and merged_into is null) then
      raise exception 'Invalid song selection';
    end if;
    return p_song;
  end if;
  if v_title is null or char_length(v_title) > 200 or private.song_title_key(v_title) = '' then
    raise exception 'Invalid song title';
  end if;
  perform pg_advisory_xact_lock(hashtextextended(private.song_title_key(v_title), 0));
  if not coalesce(p_create_new, false) then
    select array_agg(id order by id) into v_matches from public.songs
      where merged_into is null and private.song_title_key(title) = private.song_title_key(v_title);
    if cardinality(v_matches) > 1 then raise exception 'AMBIGUOUS_SONG'; end if;
    if cardinality(v_matches) = 1 then return v_matches[1]; end if;
  end if;
  insert into public.songs(title) values (v_title) returning id into v_id;
  return v_id;
end;
$$;

revoke all on function private.resolve_setlist_song(uuid, text, boolean) from public, anon, authenticated;
