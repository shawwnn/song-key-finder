-- Search keys suggest matches. They never establish composition identity.
create function private.song_title_key(p_title text) returns text
language sql immutable strict set search_path = '' as $$
  select lower(btrim(regexp_replace(p_title, '[[:space:]]+', ' ', 'g')));
$$;

revoke all on function private.song_title_key(text) from public, anon, authenticated;
