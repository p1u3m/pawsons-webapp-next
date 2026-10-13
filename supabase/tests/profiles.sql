-- Run with MCP execute_sql. Passing = error message "TEST_OK" (everything rolled back).
do $$
declare
  a uuid := gen_random_uuid();
  b uuid := gen_random_uuid();
  n int;
begin
  insert into auth.users (id, aud, role, email, raw_user_meta_data) values
    (a, 'authenticated', 'authenticated', 'a@example.test',
     '{"full_name":"Test A","avatar_url":"https://example.test/a.png"}'),
    (b, 'authenticated', 'authenticated', 'b@example.test', '{}');

  -- 1. the trigger made both profiles; name and picture come from Google, defaults are safe
  assert (select display_name from public.profiles where id = a) = 'Test A', 'name copied';
  assert (select avatar_url from public.profiles where id = a) = 'https://example.test/a.png', 'avatar copied';
  assert (select role from public.profiles where id = a) = 'user', 'default role is user';
  assert (select display_name from public.profiles where id = b) is null, 'no name stays null';

  -- 2. a member sees only their own profile
  perform set_config('request.jwt.claims', json_build_object('sub', a)::text, true);
  execute 'set local role authenticated';
  select count(*) into n from public.profiles;
  assert n = 1, 'member sees exactly one profile, saw ' || n;

  -- 3. a member can rename themselves
  update public.profiles set display_name = 'Renamed' where id = a;
  assert (select display_name from public.profiles where id = a) = 'Renamed', 'own rename works';

  -- 4. a member cannot promote themselves
  begin
    update public.profiles set role = 'admin' where id = a;
    raise exception 'FAIL: member promoted themselves';
  exception when insufficient_privilege then
    null;
  end;

  -- 5. a member cannot touch someone else
  update public.profiles set display_name = 'Hacked' where id = b;
  execute 'reset role';
  assert (select display_name from public.profiles where id = b) is null, 'other profile untouched';

  -- 6. anonymous visitors cannot read profiles at all
  execute 'set local role anon';
  begin
    perform 1 from public.profiles limit 1;
    raise exception 'FAIL: anon read profiles';
  exception when insufficient_privilege then
    null;
  end;
  execute 'reset role';

  raise exception 'TEST_OK';
end $$;
