alter table public.setlist_items drop constraint setlist_items_setlist_id_section_position_key;
alter table public.setlist_items add constraint setlist_items_setlist_id_section_position_key
  unique (setlist_id, section, position) deferrable initially immediate;

create function public.swap_shared_song_slots(
  p_actor uuid, p_list uuid, p_section text, p_expected jsonb, p_confirmed boolean
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_expected jsonb;
  v_before jsonb;
  v_after jsonb;
  v_count integer;
begin
  perform private.lock_shared_song_setlist(p_actor, p_list);
  if p_section is null or p_section not in ('praise', 'worship') then raise exception 'Invalid section'; end if;
  select jsonb_agg(case when i.id is null then null else
    jsonb_build_object('id', i.id, 'versionId', i.song_version_id) end order by p.position),
    jsonb_agg(case when i.id is null then null else
    jsonb_build_object('song', s.title, 'key', i.service_key, 'youtube_url', i.youtube_url,
      'leader', i.song_leader_member_id) end order by p.position)
    into v_expected, v_before from generate_series(1, 2) as p(position)
    left join public.setlist_items i on i.setlist_id = p_list and i.section = p_section and i.position = p.position
    left join public.songs s on s.id = i.song_id;
  if v_expected is distinct from p_expected then return jsonb_build_object('status','conflict'); end if;
  v_after := jsonb_build_array(v_before->1, v_before->0);
  if v_before = v_after then return jsonb_build_object('status','unchanged'); end if;
  select count(*) into v_count from public.setlist_changes where setlist_id = p_list and section = p_section
    and position is null and changed_field = 'order' and changed_at >=
      (date_trunc('week', now() at time zone 'Asia/Manila') at time zone 'Asia/Manila');
  if v_count >= 3 and not coalesce(p_confirmed, false) then
    return jsonb_build_object('status','confirmation_required','count',v_count,'field','order');
  end if;
  update public.setlist_items set position = 3 - position where setlist_id = p_list and section = p_section;
  perform private.record_shared_song_change(p_actor, p_list, null, p_section, null,
    'order', v_before::text, v_after::text);
  return jsonb_build_object('status','saved');
end;
$$;
revoke all on function public.swap_shared_song_slots(uuid, uuid, text, jsonb, boolean)
  from public, anon, authenticated;
grant execute on function public.swap_shared_song_slots(uuid, uuid, text, jsonb, boolean) to service_role;
