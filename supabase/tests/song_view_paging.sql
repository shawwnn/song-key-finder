-- Run after community_fixture.sql in the same transaction.
do $$
declare rows jsonb; post uuid; denied boolean := false;
begin
  perform set_config('request.jwt.claim.sub', pg_temp.cid(4)::text, true);
  perform public.match_community_recording(pg_temp.cid(6), pg_temp.cid(5));
  perform set_config('request.jwt.claim.sub', pg_temp.cid(2)::text, true);
  perform public.confirm_community_key(pg_temp.cid(5), null);
  perform public.confirm_community_key(pg_temp.cid(7), null);
  rows := public.list_song_view(false, '', 'title', false, 0, null);
  if jsonb_array_length(rows) <> 2 then raise exception 'Matched recordings were not grouped'; end if;
  rows := public.list_song_view(false, 'Song A version', 'title', false, 0, null);
  if jsonb_array_length(rows) <> 1 or rows -> 0 -> 'post' ->> 'id' <> pg_temp.cid(6)::text then
    raise exception 'Search did not find a matched title';
  end if;
  rows := public.list_song_view(false, '', 'posted', true, 0, pg_temp.cid(6));
  if jsonb_array_length(rows) <> 1 then raise exception 'Linked post not found'; end if;
  rows := public.list_song_view(true, '', 'posted', true, 0, null);
  if jsonb_array_length(rows) <> 0 then raise exception 'Another owner''s posts leaked'; end if;
  perform set_config('request.jwt.claim.sub', pg_temp.cid(4)::text, true);
  rows := public.list_song_view(true, '', 'title', false, 0, null);
  if jsonb_array_length(rows) <> 3 then raise exception 'Owned posts were grouped or missing'; end if;

  insert into public.song_posts(poster_id, title, key_tonic, mode, source_url, video_id)
    values (pg_temp.cid(4), 'Video identity', 'G', 'Major',
      'https://youtu.be/abcdefghijk', 'zzzzzzzzzzz') returning id into post;
  if (select video_id from public.song_posts where id = post) <> 'abcdefghijk' then
    raise exception 'Video identity was not derived';
  end if;
  update public.song_posts set source_url = 'https://youtu.be/zyxwvutsrqp' where id = post;
  if (select video_id from public.song_posts where id = post) <> 'zyxwvutsrqp' then
    raise exception 'Video identity was not updated';
  end if;
  begin
    update public.song_posts set source_url = 'https://example.test/video' where id = post;
  exception when invalid_parameter_value then denied := true; end;
  if not denied then raise exception 'Unsupported source accepted'; end if;
  denied := false;
  begin
    update public.song_posts set source_url = 'https://youtu.be/abcdefghijk' where id = pg_temp.cid(5);
  exception when invalid_parameter_value then denied := true; end;
  if not denied then raise exception 'Linked source changed without unlinking'; end if;

end;
$$;

-- The owner can reach posts beyond the default PostgREST row limit.
insert into public.song_posts(poster_id, title, key_tonic, mode)
select pg_temp.cid(4), 'Bulk ' || lpad(n::text, 4, '0'), 'G', 'Major'
from generate_series(1, 1003) n;
do $$
declare rows jsonb;
begin
  perform set_config('request.jwt.claim.sub', pg_temp.cid(4)::text, true);
  rows := public.list_song_view(true, 'Bulk ', 'title', false, 1000, null);
  if jsonb_array_length(rows) <> 3 or rows -> 0 -> 'post' ->> 'title' <> 'Bulk 1001' then
    raise exception 'Owner pagination or sorting failed';
  end if;
end;
$$;

update private.app_access_settings set enforced = true where singleton;
do $$
declare denied boolean := false;
begin
  perform set_config('request.jwt.claim.sub', pg_temp.cid(99)::text, true);
  begin
    perform public.list_song_view(false, '', 'posted', true, 0, null);
  exception when insufficient_privilege then denied := true; end;
  if not denied then raise exception 'Unapproved account could read song views'; end if;
  perform set_config('request.jwt.claim.sub', pg_temp.cid(4)::text, true);
  denied := false;
  begin
    perform public.list_song_view(true, '', 'invalid', true, 0, null);
  exception when invalid_parameter_value then denied := true; end;
  if not denied then raise exception 'Invalid sort accepted'; end if;
end;
$$;

set local role authenticated;
select set_config('request.jwt.claim.sub', pg_temp.cid(4)::text, true);
do $$
declare denied boolean := false;
begin
  perform public.list_song_view(true, 'Bulk', 'title', false, 0, null);
  begin
    perform 1 from private.community_reviews limit 1;
  exception when insufficient_privilege then denied := true; end;
  if not denied then raise exception 'Private review records were readable'; end if;
end;
$$;
reset role;
