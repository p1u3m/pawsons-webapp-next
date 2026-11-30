-- Run with MCP execute_sql. Passing = error message "TEST_OK" (everything rolled back).
-- Real posts exist, so the test inserts its own INFP posts (language 'en') and counts relative to them.
do $$
declare
  a uuid := gen_random_uuid();
  b uuid := gen_random_uuid();
  c uuid := gen_random_uuid();
  adm uuid := gen_random_uuid();
  p int[] := '{}';
  q int;
  pid int;
  n int;
  n2 int;
  r record;
  k int;
begin
  insert into auth.users (id, aud, role, email) values
    (a, 'authenticated', 'authenticated', 'col-a@example.test'),
    (b, 'authenticated', 'authenticated', 'col-b@example.test'),
    (c, 'authenticated', 'authenticated', 'col-c@example.test'),
    (adm, 'authenticated', 'authenticated', 'col-adm@example.test');
  update public.profiles set role = 'admin' where id = adm;

  -- five situation posts and one quote post (INFP, en)
  for k in 1..5 loop
    insert into public.contents (category, character_type, language, situation_no, title)
    values ('situation', 'INFP', 'en', 900 + k, 'zz-col-' || k) returning id into pid;
    p := p || pid;
  end loop;
  insert into public.contents (category, character_type, language, title)
  values ('quote', 'INFP', 'en', 'zz-col-quote') returning id into q;

  -- the catalogue
  assert (select count(*) from public.collectibles) = 192, '192 collectibles';
  assert not exists (
    select 1 from public.collectibles group by character_type having count(*) <> 12), '12 per type';
  assert (select count(*) from public.collectibles
          where slot between 10 and 12 and rule = 'coming_soon') = 48, 'slots 10-12 coming soon';
  assert (select id from public.collectibles where character_type = 'INFP' and slot = 1) = 'infp-01', 'id format';

  -- anon: read the catalogue, cannot call the functions
  execute 'set local role anon';
  assert (select count(*) from public.collectibles) = 192, 'anon reads collectibles';
  begin perform public.collect_record('quiz_result', 'INFP'); raise exception 'anon record allowed';
  exception when insufficient_privilege then null; end;
  begin perform * from public.collect_sync(); raise exception 'anon sync allowed';
  exception when insufficient_privilege then null; end;
  execute 'reset role';

  -- member A
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';

  begin
    insert into public.collect_events (user_id, kind, character_type, day) values (a, 'quiz_result', 'INFP', current_date);
    raise exception 'direct event insert allowed';
  exception when insufficient_privilege then null; end;
  begin
    insert into public.member_collectibles (user_id, collectible_id) values (a, 'infp-01');
    raise exception 'direct member_collectibles insert allowed';
  exception when insufficient_privilege then null; end;

  -- a fresh member's first record call returns only infp-01 and awards no signup gift
  assert (select array_agg(id) from public.collect_record('quiz_result', 'INFP')) = array['infp-01'], 'quiz earns exactly 01';
  assert not exists (select 1 from public.member_collectibles where collectible_id like '%-09'), 'record awards no -09';
  perform * from public.collect_sync();
  assert (select count(*) from public.member_collectibles where collectible_id like '%-09') = 16, 'sync awards all -09';
  assert (select count(*) from public.collect_record('quiz_result', 'INFP')) = 0, 'same-day repeat returns nothing';
  assert (select array_agg(id) from public.collect_record('quiz_result', 'ENTP')) = array['entp-01'], 'ENTP quiz';

  -- reads
  assert (select array_agg(id) from public.collect_record('read', null, p[1])) @> array['infp-02'], 'first read earns 02';
  perform public.collect_record('read', null, p[1]);
  assert (select current from public.collect_sync() where collectible_id = 'infp-02') = 1, 'repeat read: 02 stays 1';
  assert (select current from public.collect_sync() where collectible_id = 'infp-03') = 1, 'repeat read: 03 stays 1';
  perform public.collect_record('read', null, p[2]);
  perform public.collect_record('read', null, p[3]);
  assert exists (select 1 from public.member_collectibles where collectible_id = 'infp-03'), '3 reads earn 03';
  assert not exists (select 1 from public.member_collectibles where collectible_id = 'infp-04'), '04 not yet';
  perform public.collect_record('read', null, p[4]);
  perform public.collect_record('read', null, p[5]);
  assert exists (select 1 from public.member_collectibles where collectible_id = 'infp-04'), '5 reads earn 04';
  assert not exists (select 1 from public.member_collectibles where collectible_id = 'infp-06'), 'quote not read yet';
  perform public.collect_record('read', null, q);
  assert exists (select 1 from public.member_collectibles where collectible_id = 'infp-06'), 'quote earns 06';

  -- read every INFP post in 'en' (real ones too)
  execute 'reset role';
  for r in select id from public.contents where character_type = 'INFP' and language = 'en' loop
    execute 'set local role authenticated';
    perform public.collect_record('read', null, r.id);
    execute 'reset role';
  end loop;
  execute 'set local role authenticated';
  assert exists (select 1 from public.member_collectibles where collectible_id = 'infp-05'), 'all en posts earn 05';

  -- a new post does not take 05 away, but progress drops below target
  execute 'reset role';
  insert into public.contents (category, character_type, language, situation_no, title)
  values ('situation', 'INFP', 'en', 999, 'zz-col-new');
  execute 'set local role authenticated';
  assert (select earned_at from public.collect_sync() where collectible_id = 'infp-05') is not null, '05 kept';
  assert (select current < target from public.collect_sync() where collectible_id = 'infp-05'), '05 progress below target';
  assert (select count(*) from public.collect_sync()) = 192, 'sync returns 192';

  execute 'reset role';
  select count(*) into n from public.member_collectibles where user_id = a;

  -- member B sees none of A's rows
  perform set_config('request.jwt.claims', json_build_object('sub', b, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  assert (select count(*) from public.member_collectibles where user_id = a) = 0, 'B cannot see A earned';
  assert (select count(*) from public.collect_events where user_id = a) = 0, 'B cannot see A events';
  -- fresh member sync
  assert (select count(*) from public.collect_sync()) = 192, 'fresh sync 192';
  assert (select count(*) from public.collect_sync()
          where collectible_id like '%-09' and earned_at is not null) = 16, 'all -09 earned';
  assert not exists (select 1 from public.collect_sync()
                     where right(collectible_id, 2) in ('10','11','12') and earned_at is not null), 'no 10-12 earned';

  -- bad input
  begin perform public.collect_record('read', null, 999999999); raise exception 'unknown post accepted';
  exception when sqlstate '22023' then null; end;
  begin perform public.collect_record('quiz_result', 'XXXX'); raise exception 'bad type accepted';
  exception when sqlstate '22023' then null; end;
  begin perform public.collect_record('nope'); raise exception 'bad kind accepted';
  exception when sqlstate '22023' then null; end;

  -- member cannot edit the catalogue
  -- the post decides the type, not the argument
  perform public.collect_record('read', 'ENTP', p[2]);
  assert (select count(*) from public.collect_events
          where user_id = b and kind = 'read' and content_id = p[2] and character_type = 'INFP') = 1, 'event stored as INFP';
  assert exists (select 1 from public.member_collectibles where user_id = b and collectible_id = 'infp-02'), 'INFP progress advances';
  assert not exists (select 1 from public.member_collectibles where user_id = b and collectible_id = 'entp-02'), 'ENTP does not';

  update public.collectibles set name = 'x';
  get diagnostics n2 = row_count;
  assert n2 = 0, 'member update changes 0 rows';
  execute 'reset role';

  -- a counted rule needs a rule_value
  begin
    update public.collectibles set rule = 'read_count', rule_value = null where id = 'infp-10';
    raise exception 'null rule_value accepted';
  exception when check_violation then null; end;

  -- direct read events on 3 distinct days for C
  insert into public.collect_events (user_id, kind, character_type, content_id, day) values
    (c, 'read', 'INFP', p[1], current_date - 2),
    (c, 'read', 'INFP', p[1], current_date - 1),
    (c, 'read', 'INFP', p[1], current_date);
  perform set_config('request.jwt.claims', json_build_object('sub', c, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  perform * from public.collect_sync();
  assert exists (select 1 from public.member_collectibles where collectible_id = 'infp-07'), '3 days earn 07';
  assert not exists (select 1 from public.member_collectibles where collectible_id = 'infp-08'), '08 not yet';
  execute 'reset role';

  -- signup rule
  update public.collectibles set rule = 'signup' where id = 'infp-10';
  perform set_config('request.jwt.claims', json_build_object('sub', c, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  perform * from public.collect_sync();
  assert exists (select 1 from public.member_collectibles where collectible_id = 'infp-10'), 'signup rule earns 10';
  execute 'reset role';

  -- admin can edit the catalogue
  perform set_config('request.jwt.claims', json_build_object('sub', adm, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  update public.collectibles set name = 'x' where id = 'infp-02';
  get diagnostics n2 = row_count;
  assert n2 = 1, 'admin update changes 1 row';
  execute 'reset role';

  -- deleting two posts A read on the same day works and keeps what A earned
  delete from public.contents where id in (p[1], p[2]);
  assert (select count(*) from public.member_collectibles where user_id = a) = n, 'earned stays after post delete';

  raise exception 'TEST_OK';
end $$;
