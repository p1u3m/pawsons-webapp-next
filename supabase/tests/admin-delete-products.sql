-- Run with MCP execute_sql. Passing = error message "TEST_OK" (everything rolled back).
do $$
declare
  a uuid := gen_random_uuid();
  m uuid := gen_random_uuid();
begin
  insert into auth.users (id, aud, role, email) values
    (a, 'authenticated', 'authenticated', 'del-admin@example.test'),
    (m, 'authenticated', 'authenticated', 'del-member@example.test');
  update public.profiles set role = 'admin' where id = a;
  insert into public.shop_products (slug, title, kind, price_satang) values ('zz-del', 'Del', 'mug', 5000);
  insert into public.shop_product_images (product_slug, path, sort_order) values ('zz-del', 'zz-del/1.jpg', 1);

  -- a member cannot delete a product
  perform set_config('request.jwt.claims', json_build_object('sub', m, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  begin delete from public.shop_products where slug = 'zz-del';
  exception when insufficient_privilege then null; end;
  execute 'reset role';
  assert exists (select 1 from public.shop_products where slug = 'zz-del'), 'member cannot delete a product';

  -- an admin can, and the extra pictures go with it
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  delete from public.shop_products where slug = 'zz-del';
  execute 'reset role';
  assert not exists (select 1 from public.shop_products where slug = 'zz-del'), 'admin deletes a product';
  assert not exists (select 1 from public.shop_product_images where product_slug = 'zz-del'), 'its pictures go too';
  raise exception 'TEST_OK';
end $$;
