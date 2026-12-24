create function private.apply_bulletin_review()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.status <> old.status and not (
    (old.status = 'draft' and new.status in ('published', 'rejected')) or
    (old.status = 'published' and new.status = 'unpublished') or
    (old.status = 'unpublished' and new.status = 'published')
  ) then
    raise exception 'Invalid bulletin status change';
  end if;
  new.published_at := old.published_at;
  if new.status = 'published' and new.published_at is null then
    new.published_at := now();
  end if;
  return new;
end;
$$;

create trigger bulletin_review before update on public.bulletin_entries
  for each row execute function private.apply_bulletin_review();
