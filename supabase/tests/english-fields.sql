-- Run with MCP execute_sql. Passing = error message "TEST_OK" (everything rolled back).
-- English fields: everyone reads them, members cannot write them, admins can.
do $$
declare
  member uuid := gen_random_uuid();
  boss uuid := gen_random_uuid();
  n int;
begin
  -- Every coin item has an English name.
  assert (select count(*) from public.coin_items where coalesce(name_en, '') = '') = 0,
    'every coin item has an English name';

  -- A visitor reads the English fields.
  execute 'set local role anon';
  perform title_en, description_en from public.shop_products limit 1;
  perform name_en, description_en from public.coin_items limit 1;
  execute 'reset role';

  insert into auth.users (id, aud, role, email) values
    (boss, 'authenticated', 'authenticated', 'en-admin@example.test'),
    (member, 'authenticated', 'authenticated', 'en-member@example.test');
  update public.profiles set role = 'admin' where id = boss;
  insert into public.shop_products (slug, title, kind, price_satang)
  values ('test-english-fields', 'ทดสอบ', 'mug', 5000);

  -- A member's update matches no row (RLS): the English title stays empty.
  perform set_config('request.jwt.claims', json_build_object('sub', member, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  begin update public.shop_products set title_en = 'Hacked' where slug = 'test-english-fields';
  exception when insufficient_privilege then null; end;
  execute 'reset role';
  assert (select title_en from public.shop_products where slug = 'test-english-fields') is null,
    'a member cannot write the English title';

  -- An admin can.
  perform set_config('request.jwt.claims', json_build_object('sub', boss, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  update public.shop_products set title_en = 'Test', description_en = 'A test'
  where slug = 'test-english-fields';
  get diagnostics n = row_count;
  execute 'reset role';
  assert n = 1, 'the admin update reached the row';
  assert (select title_en from public.shop_products where slug = 'test-english-fields') = 'Test',
    'an admin writes the English title';

  raise exception 'TEST_OK';
end $$;
