-- Compare distinct character trigrams for suggestions only.
create function private.song_title_similarity(p_left text, p_right text) returns real
language sql immutable strict set search_path = '' as $$
  with a as (
    select distinct substr(p_left, n, 3) as gram from generate_series(1, char_length(p_left) - 2) as n
  ), b as (
    select distinct substr(p_right, n, 3) as gram from generate_series(1, char_length(p_right) - 2) as n
  )
  select coalesce(2.0 * (select count(*) from a join b using (gram)) /
    nullif((select count(*) from a) + (select count(*) from b), 0), 0)::real;
$$;

revoke all on function private.song_title_similarity(text, text) from public, anon, authenticated;
