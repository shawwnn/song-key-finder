-- Section assignments are recorded context, not proof of who sang a song.
create function private.team_song_history(p_team uuid, p_songs uuid[])
returns table(item_id uuid, song_id uuid, version_id uuid, service_date date, section text,
  section_leader text, service_key text, youtube_url text, artist text)
language sql stable set search_path = '' as $$
  select item.id, item.song_id, item.song_version_id, lists.service_date, item.section,
    leader.display_name, item.service_key, item.youtube_url, version.artist
  from public.setlist_items as item
  join public.setlists as lists on lists.id = item.setlist_id
  left join public.song_versions as version on version.id = item.song_version_id
  left join public.setlist_roster_members as leader on leader.id =
    case when item.section = 'praise' then lists.praise_leader_member_id else lists.worship_leader_member_id end
    and leader.team_id = p_team
  where lists.team_id = p_team and lists.service_date <= current_date and item.song_id = any(p_songs);
$$;

revoke all on function private.team_song_history(uuid, uuid[]) from public, anon, authenticated;
