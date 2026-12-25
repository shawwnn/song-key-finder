create or replace function public.admin_song_duplicate_preview(p_concern uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare c public.song_duplicate_concerns;
begin
  perform private.require_song_admin();
  select * into c from public.song_duplicate_concerns where id = p_concern;
  if not found then raise exception 'Concern not found'; end if;
  return jsonb_build_object(
    'id', c.id, 'status', c.status,
    'token', md5(private.song_merge_snapshot(c.song_a, c.song_b)::text),
    'songs', (select jsonb_agg(jsonb_build_object('id', s.id, 'title', s.title))
      from public.songs as s where s.id in (c.song_a, c.song_b)),
    'versions', coalesce((select jsonb_agg(jsonb_build_object('song_id', v.song_id, 'key', v.service_key,
      'url', v.youtube_url, 'artist', v.artist)) from public.song_versions as v
      where v.song_id in (c.song_a, c.song_b)), '[]'::jsonb),
    'services', coalesce((select jsonb_agg(to_jsonb(x)) from (
      select i.song_id, i.setlist_id, i.section, i.position, l.service_date, t.name as team
      from public.setlist_items as i join public.setlists as l on l.id = i.setlist_id
      join public.setlist_teams as t on t.id = l.team_id where i.song_id in (c.song_a, c.song_b)
      order by l.service_date desc, i.id limit 200
    ) as x), '[]'::jsonb),
    'service_count', (select count(*) from public.setlist_items where song_id in (c.song_a, c.song_b)),
    'team_count', (select count(*) from (
      select team_id from public.team_repertoire where song_id in (c.song_a, c.song_b)
      union select l.team_id from public.setlists as l join public.setlist_items as i on i.setlist_id = l.id
        where i.song_id in (c.song_a, c.song_b)
    ) as teams),
    'repertoire_count', (select count(*) from public.team_repertoire where song_id in (c.song_a, c.song_b)),
    'invalid_video_count', (select count(*) from public.setlist_items where song_id in (c.song_a, c.song_b)
      and nullif(btrim(youtube_url), '') is not null and private.song_video_id(btrim(youtube_url)) is null),
    'invalid_video_entries', (select coalesce(jsonb_agg(to_jsonb(x)), '[]'::jsonb) from (
      select setlist_id, song_id, section, position from public.setlist_items
      where song_id in (c.song_a, c.song_b) and nullif(btrim(youtube_url), '') is not null
      and private.song_video_id(btrim(youtube_url)) is null order by setlist_id, position
    ) as x),
    'invalid_video_songs', (select coalesce(jsonb_agg(distinct song_id), '[]'::jsonb)
      from public.setlist_items where song_id in (c.song_a, c.song_b)
      and nullif(btrim(youtube_url), '') is not null and private.song_video_id(btrim(youtube_url)) is null),
    'conflicts', (select coalesce(jsonb_agg(setlist_id), '[]'::jsonb) from (
      select setlist_id from public.setlist_items where song_id in (c.song_a, c.song_b)
      group by setlist_id having count(*) > 1
    ) as conflicts)
  );
end;
$$;
