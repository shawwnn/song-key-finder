create or replace function public.apply_setlist_analysis_key()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_tonic text := new.result->'key'->>'tonic';
  v_mode text := new.result->'key'->>'mode';
  v_item public.setlist_items;
  v_key text;
begin
  if new.setlist_item_id is null or new.status <> 'complete' or old.status = 'complete'
    or v_tonic is null or v_tonic !~ '^[A-G](#|b)?$' or v_mode is null or v_mode not in ('Major', 'Minor')
  then return new; end if;
  v_key := v_tonic || ' ' || v_mode;
  if new.comparison_snapshot is null then
    if private.can_edit_setlist_comparison(new.owner_user_id, new.setlist_item_id) then
      update public.setlist_items set service_key = v_key, key_is_estimated = true
        where id = new.setlist_item_id and youtube_url = new.url and service_key is null;
    end if;
    return new;
  end if;
  if new.purpose <> 'setlist' or new.comparison_snapshot->>'key' is not null then return new; end if;
  perform 1 from public.setlists where id = (select setlist_id from public.setlist_items
    where id = new.setlist_item_id) for update;
  select * into v_item from public.setlist_items where id = new.setlist_item_id for update;
  if not found or not private.can_edit_setlist_comparison(new.owner_user_id, new.setlist_item_id)
    or private.setlist_comparison_snapshot(new.setlist_item_id) is distinct from new.comparison_snapshot
  then return new; end if;
  update public.setlist_items set service_key = v_key, key_is_estimated = true
    where id = v_item.id and service_key is null and youtube_url = new.url;
  if found then
    perform private.record_shared_song_change(new.owner_user_id, v_item.setlist_id, v_item.id,
      v_item.section, v_item.position, 'key', null, v_key);
  end if;
  return new;
end;
$$;
