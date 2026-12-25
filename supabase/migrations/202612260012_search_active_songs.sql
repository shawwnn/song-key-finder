create or replace function public.search_setlist_songs(p_setlist uuid, p_query text)
returns table(song_id uuid, title text, match_kind text, score real)
language plpgsql stable security definer set search_path = '' as $$
declare v_query text := private.song_title_key(p_query);
begin
  perform private.require_setlist_team(p_setlist);
  if v_query is null or char_length(v_query) not between 1 and 200 then return; end if;
  return query
  with candidates as (
    select s.id, s.title, private.song_title_key(s.title) as title_key
    from public.songs as s where s.merged_into is null
  ), scored as (
    select c.*, private.song_title_similarity(c.title_key, v_query) as similarity from candidates as c
  )
  select s.id, s.title,
    case when s.title_key = v_query then 'exact' when starts_with(s.title_key, v_query) then 'prefix'
      else 'similar' end, s.similarity
  from scored as s
  where s.title_key = v_query or (char_length(v_query) >= 2 and starts_with(s.title_key, v_query))
    or (char_length(v_query) >= 3 and s.similarity >= 0.35)
  order by case when s.title_key = v_query then 0 when starts_with(s.title_key, v_query) then 1 else 2 end,
    s.similarity desc, s.title, s.id
  limit 50;
end;
$$;

revoke all on function public.search_setlist_songs(uuid, text) from public, anon;
grant execute on function public.search_setlist_songs(uuid, text) to authenticated;
