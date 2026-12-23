create or replace function public.refresh_setlist_analysis_url()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_url text;
  v_key text;
begin
  if old.status <> 'processing' and new.status = 'processing' then
    if new.comparison_snapshot is not null then
      select youtube_url into v_url from public.setlist_items where id = new.setlist_item_id for update;
      if v_url is null or v_url is distinct from new.url then new.url := ''; end if;
      return new;
    end if;
    if new.setlist_item_id is not null then
      select youtube_url, service_key into v_url, v_key
        from public.setlist_items where id = new.setlist_item_id for update;
      new.url := case when v_key is null then coalesce(v_url, '') else '' end;
    end if;
  end if;
  return new;
end;
$$;
