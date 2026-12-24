begin;
create function private.community_tonic(p_key text) returns private.community_tonic
language sql immutable strict set search_path = '' as $$
  select (case p_key when 'Db' then 'C#' when 'Eb' then 'D#' when 'Gb' then 'F#'
    when 'Ab' then 'G#' when 'Bb' then 'A#' else p_key end)::private.community_tonic;
$$;
revoke all on function private.community_tonic(text) from public, anon, authenticated;
commit;
