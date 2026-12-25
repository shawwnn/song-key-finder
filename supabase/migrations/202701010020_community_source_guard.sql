begin;
create function private.guard_community_source() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (new.source_url is distinct from old.source_url or new.video_id is distinct from old.video_id)
    and exists (select 1 from private.community_post_links where post_id = old.id)
  then raise exception 'Ask an admin to unlink before changing the source' using errcode = '22023'; end if;
  return new;
end;
$$;
revoke all on function private.guard_community_source() from public, anon, authenticated;
create trigger guard_community_source before update of source_url, video_id on public.song_posts
  for each row execute function private.guard_community_source();
commit;
