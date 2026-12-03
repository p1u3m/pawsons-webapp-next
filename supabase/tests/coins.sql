-- Run with MCP execute_sql. Passing = error message "TEST_OK" (everything rolled back).
do $$
declare
  a uuid := gen_random_uuid();
  b uuid := gen_random_uuid();
  today date := (now() at time zone 'Asia/Bangkok')::date;
  r record;
  k int;
begin
  insert into auth.users (id, aud, role, email) values
    (a, 'authenticated', 'authenticated', 'coin-a@example.test'),
    (b, 'authenticated', 'authenticated', 'coin-b@example.test');

  assert (select count(*) from public.coin_items where active) >= 1, 'items seeded';

  -- anon: reads the items, cannot call the functions
  execute 'set local role anon';
  assert (select count(*) from public.coin_items) >= 1, 'anon reads items';
  begin perform * from public.coin_checkin(); raise exception 'anon checkin allowed';
  exception when insufficient_privilege then null; end;
  begin perform * from public.coin_status(); raise exception 'anon status allowed';
  exception when insufficient_privilege then null; end;
  begin perform * from public.coin_buy('room-seedling'); raise exception 'anon buy allowed';
  exception when insufficient_privilege then null; end;
  execute 'reset role';

  -- member A, fresh
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';

  begin
    insert into public.coin_ledger (user_id, delta, reason, day) values (a, 100, 'checkin', today - 30);
    raise exception 'direct ledger insert allowed';
  exception when insufficient_privilege then null; end;
  begin
    insert into public.member_items (user_id, item_id) values (a, 'room-sun');
    raise exception 'direct member_items insert allowed';
  exception when insufficient_privilege then null; end;

  select * into r from public.coin_status();
  assert r.balance = 0 and r.streak = 0 and not r.checked_today and r.week = '{}', 'fresh status';

  select * into r from public.coin_checkin();
  assert r.added = 1 and r.bonus = 0 and r.balance = 1 and r.streak = 1, 'first checkin';
  select * into r from public.coin_checkin();
  assert r.added = 0 and r.balance = 1 and r.streak = 1, 'second checkin same day gives nothing';
  select * into r from public.coin_status();
  assert r.checked_today and r.week = array[today], 'status after checkin';

  begin perform * from public.coin_buy('room-blossom'); raise exception 'bought without coins';
  exception when raise_exception then
    if sqlerrm = 'bought without coins' then raise; end if;
  end;
  begin perform * from public.coin_buy('nope'); raise exception 'bought unknown item';
  exception when invalid_parameter_value then null; end;
  execute 'reset role';

  -- streak: B checked in the six days before today; today's check-in is the 7th and earns +3
  for k in 1..6 loop
    insert into public.coin_ledger (user_id, delta, reason, day) values (b, 1, 'checkin', today - k);
  end loop;
  insert into public.coin_ledger (user_id, delta, reason, day) values (b, 1, 'checkin', today - 9);
  perform set_config('request.jwt.claims', json_build_object('sub', b, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  select * into r from public.coin_status();
  assert r.streak = 6 and not r.checked_today and r.balance = 7, 'open day keeps yesterday''s streak';
  assert cardinality(r.week) = 6, 'week shows the last 7 days only';
  select * into r from public.coin_checkin();
  assert r.added = 1 and r.bonus = 3 and r.streak = 7 and r.balance = 11, '7th day bonus';
  select * into r from public.coin_checkin();
  assert r.added = 0 and r.bonus = 0 and r.balance = 11, 'bonus once';

  -- buying
  select * into r from public.coin_buy('room-tree');
  assert r.balance = 1, 'tree costs 10';
  assert exists (select 1 from public.member_items where item_id = 'room-tree'), 'owns the tree';
  begin perform * from public.coin_buy('room-tree'); raise exception 'bought twice';
  exception when unique_violation then null; end;
  begin perform * from public.coin_buy('room-blossom'); raise exception 'overspent';
  exception when raise_exception then
    if sqlerrm = 'overspent' then raise; end if;
  end;
  assert (select balance from public.coin_status()) = 1, 'failed buy spends nothing';

  -- placing: B may take the tree out of the room and back, and change nothing else
  update public.member_items set placed = false where item_id = 'room-tree';
  assert not (select placed from public.member_items where item_id = 'room-tree'), 'tree put away';
  update public.member_items set placed = true where item_id = 'room-tree';
  begin
    update public.member_items set item_id = 'room-sun' where item_id = 'room-tree';
    raise exception 'item swap allowed';
  exception when insufficient_privilege then null; end;
  begin
    update public.member_items set bought_at = now() - interval '1 year' where item_id = 'room-tree';
    raise exception 'bought_at change allowed';
  exception when insufficient_privilege then null; end;

  -- B sees only own rows
  assert not exists (select 1 from public.coin_ledger where user_id <> b), 'ledger own only';
  assert not exists (select 1 from public.member_items where user_id <> b), 'items own only';
  execute 'reset role';

  -- a missed day resets the streak
  delete from public.coin_ledger where user_id = a;
  insert into public.coin_ledger (user_id, delta, reason, day) values
    (a, 1, 'checkin', today - 2), (a, 1, 'checkin', today - 3);
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  assert (select streak from public.coin_status()) = 0, 'gap resets streak';
  assert (select streak from public.coin_checkin()) = 1, 'new streak starts at 1';
  execute 'reset role';

  raise exception 'TEST_OK';
end;
$$;
