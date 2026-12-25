-- Run in an isolated database after the queue migrations.
begin;
insert into auth.users(id) values
  ('00000000-0000-4000-8000-000000000001'),
  ('00000000-0000-4000-8000-000000000002');

savepoint accounts;
do $$
declare
  v_first uuid := '00000000-0000-4000-8000-000000000001';
  v_second uuid := '00000000-0000-4000-8000-000000000002';
  v_url text := 'https://youtu.be/dQw4w9WgXcQ';
begin
  if exists (select 1 from public.analysis_queue_entries) then
    raise exception 'Test requires an empty queue';
  end if;
  for i in 1..10 loop
    if public.enqueue_analysis(v_first, null, v_url) is null then raise exception 'Admission failed'; end if;
  end loop;
  if (select count(*) from public.analysis_queue_entries where owner_user_id = v_first) <> 10 then
    raise exception 'Single account count incorrect';
  end if;
  if public.enqueue_analysis(v_second, null, v_url) is not null then raise exception 'Capacity exceeded'; end if;
end;
$$;
rollback to accounts;

do $$
declare
  v_first uuid := '00000000-0000-4000-8000-000000000001';
  v_second uuid := '00000000-0000-4000-8000-000000000002';
  v_url text := 'https://youtu.be/dQw4w9WgXcQ';
begin
  for i in 1..5 loop
    if public.enqueue_analysis(v_first, null, v_url) is null then raise exception 'First admission failed'; end if;
    if public.enqueue_analysis(v_second, null, v_url) is null then raise exception 'Second admission failed'; end if;
  end loop;
  if (select count(*) from public.analysis_queue_entries where owner_user_id = v_first) <> 5
    or (select count(*) from public.analysis_queue_entries where owner_user_id = v_second) <> 5 then
    raise exception 'Account counts incorrect';
  end if;
  if public.enqueue_analysis(v_first, null, v_url) is not null then raise exception 'Capacity exceeded'; end if;
end;
$$;
rollback;
