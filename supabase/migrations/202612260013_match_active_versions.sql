-- Return identities only for details supplied by the caller.
create or replace function public.match_setlist_song_version(p_setlist uuid, p_title text, p_key text, p_url text)
returns table(song_id uuid, version_id uuid)
language plpgsql stable security definer set search_path = '' as $$
declare v_video text := private.song_video_id(nullif(btrim(p_url), ''));
begin
  perform private.require_setlist_team(p_setlist);
  if v_video is null or nullif(btrim(p_key), '') is null then return; end if;
  return query select s.id, v.id from public.songs as s
    join public.song_versions as v on v.song_id = s.id
    where s.merged_into is null and private.song_title_key(s.title) = private.song_title_key(p_title)
      and v.service_key = btrim(p_key) and v.youtube_video_id = v_video
    order by s.id, v.id limit 50;
end;
$$;

revoke all on function public.match_setlist_song_version(uuid, text, text, text) from public, anon;
grant execute on function public.match_setlist_song_version(uuid, text, text, text) to authenticated;
