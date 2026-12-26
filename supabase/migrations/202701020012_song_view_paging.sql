begin;

-- Derive the video identity on the server for both API and direct table writes.
create function private.sync_song_post_video() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  new.video_id := private.song_video_id(new.source_url);
  if new.source_url is not null and new.video_id is null then
    raise exception 'Unsupported YouTube URL' using errcode = '22023';
  end if;
  return new;
end;
$$;
revoke all on function private.sync_song_post_video() from public, anon, authenticated;
create trigger sync_song_post_video before insert or update of source_url, video_id
  on public.song_posts for each row execute function private.sync_song_post_video();

-- Repair stale IDs without changing the source URL. A uniqueness conflict aborts
-- the migration so an operator can resolve duplicate posts before retrying.
update public.song_posts set source_url = source_url, updated_at = now()
where video_id is distinct from private.song_video_id(source_url);

-- A page contains one extra row so callers can detect the next page.
create function public.list_song_view(
  p_mine boolean, p_search text, p_sort text, p_desc boolean, p_offset integer, p_post uuid default null
) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare result jsonb;
begin
  perform private.community_require_access();
  if p_mine is null or p_desc is null or p_offset is null or p_offset not between 0 and 1000000
    or p_sort is null or p_sort not in ('posted', 'title', 'used')
    or char_length(coalesce(p_search, '')) > 100 then
    raise exception 'Invalid song view query' using errcode = '22023';
  end if;

  with eligible as (
    select p.*, l.recording_id
    from public.song_posts p
    left join private.community_post_links l on l.post_id = p.id
    left join private.community_recordings r on r.id = l.recording_id
    where p.deleted_at is null
      and (p_post is null or p.id = p_post)
      and (case when p_mine then p.poster_id = auth.uid() else exists (
        select 1 from private.community_confirmations c
        join private.community_suggestions s on s.id = c.suggestion_id
        where c.recording_id = r.id and s.tonic = r.displayed_key and s.mode = r.displayed_mode
      ) end)
      and (p_post is not null or coalesce(btrim(p_search), '') = ''
        or position(lower(btrim(p_search)) in lower(p.title)) > 0
        or position(lower(btrim(p_search)) in lower(coalesce(p.artist, ''))) > 0)
  ), grouped as (
    select e.*, row_number() over (
      partition by case when p_mine or p_post is not null then 'p:' || e.id::text
        else coalesce('r:' || e.recording_id::text, 'p:' || e.id::text) end
      order by e.created_at, e.id
    ) as representative from eligible e
  ), usage_dates as (
    select i.song_id, max(s.service_date) as last_used
    from public.setlist_items i
    join public.setlists s on s.id = i.setlist_id
    join public.setlist_team_members m on m.team_id = s.team_id and m.user_id = auth.uid()
    where s.service_date <= (now() at time zone 'Asia/Manila')::date
      and i.song_id in (select song_id from grouped where representative = 1)
    group by i.song_id
  ), ordered as (
    select g.*, u.last_used, row_number() over (order by
      case when p_sort = 'posted' and p_desc then g.created_at end desc,
      case when p_sort = 'posted' and not p_desc then g.created_at end asc,
      case when p_sort = 'title' and p_desc then lower(g.title) end desc,
      case when p_sort = 'title' and not p_desc then lower(g.title) end asc,
      case when p_sort = 'used' and p_desc then u.last_used end desc nulls last,
      case when p_sort = 'used' and not p_desc then u.last_used end asc nulls last,
      g.id
    ) as ordinal
    from grouped g left join usage_dates u on u.song_id = g.song_id
    where g.representative = 1
  ), page as (
    select * from ordered order by ordinal limit 21 offset p_offset
  )
  select coalesce(jsonb_agg(jsonb_build_object(
    'post', jsonb_build_object('id', id, 'poster_id', poster_id, 'poster_name', poster_name,
      'song_id', song_id, 'title', title, 'artist', artist, 'source_url', source_url,
      'key_tonic', key_tonic, 'mode', mode, 'created_at', created_at, 'deleted_at', deleted_at),
    'summary', private.community_summary(id), 'lastUsedOn', last_used
  ) order by ordinal), '[]'::jsonb) into result from page;
  return result;
end;
$$;

revoke all on function public.list_song_view(boolean, text, text, boolean, integer, uuid)
  from public, anon, authenticated;
grant execute on function public.list_song_view(boolean, text, text, boolean, integer, uuid) to authenticated;
commit;
