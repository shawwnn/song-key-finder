begin;
create function pg_temp.cid(n integer) returns uuid language sql immutable as $$
  select ('c0000000-0000-4000-8000-' || lpad(n::text, 12, '0'))::uuid;
$$;
insert into auth.users(id, email, email_confirmed_at)
select pg_temp.cid(n), 'review' || n || '@example.test', now() from generate_series(1, 4) n;
insert into auth.identities(user_id, provider, identity_data)
select pg_temp.cid(n), 'google', jsonb_build_object('email', 'review' || n || '@example.test',
  'email_verified', true, 'full_name', 'Reviewer ' || n) from generate_series(1, 4) n;
insert into private.app_access_grants(email, user_id, active, claimed_at)
select 'review' || n || '@example.test', pg_temp.cid(n), true, now() from generate_series(1, 4) n;
insert into public.saved_song_admins(user_id) values (pg_temp.cid(1));
insert into public.song_posts(id, poster_id, title, key_tonic, mode) values
  (pg_temp.cid(5), pg_temp.cid(4), 'Song A', 'G', 'Major'),
  (pg_temp.cid(6), pg_temp.cid(4), 'Song A version', 'D', 'Minor'),
  (pg_temp.cid(7), pg_temp.cid(4), 'Song B', 'C#', 'Major');
select set_config('request.jwt.claim.sub', pg_temp.cid(1)::text, true);
select public.admin_set_community_reviewer('review2@example.test', true);
select public.admin_set_community_reviewer('review3@example.test', true);
