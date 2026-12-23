-- Run in an isolated database after the queue migrations.
begin;
insert into auth.users(id) values ('00000000-0000-4000-8000-000000000001');

do $$
declare
  v_user uuid := '00000000-0000-4000-8000-000000000001';
  v_guest text := repeat('a', 64);
  v_url text := 'https://youtu.be/dQw4w9WgXcQ';
begin
  if exists (select 1 from public.analysis_queue_entries) then
    raise exception 'Test requires an empty queue';
  end if;
  for i in 1..5 loop
    if public.enqueue_analysis(null, v_guest, v_url) is null then raise exception 'Guest admission failed'; end if;
    if public.enqueue_analysis(v_user, null, v_url) is null then raise exception 'User admission failed'; end if;
  end loop;
  if (select count(*) from public.analysis_queue_entries where guest_hash = v_guest) <> 5
    or (select count(*) from public.analysis_queue_entries where owner_user_id = v_user) <> 5 then
    raise exception 'Ownership counts are incorrect';
  end if;
  if public.enqueue_analysis(null, repeat('b', 64), v_url) is not null then
    raise exception 'Eleventh entry exceeded shared capacity';
  end if;
end;
$$;
rollback;
