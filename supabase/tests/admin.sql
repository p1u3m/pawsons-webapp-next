-- Run with MCP execute_sql. Passing = error message "TEST_OK" (everything rolled back).
do $$
declare
  a uuid := gen_random_uuid();
  m uuid := gen_random_uuid();
  paid_order uuid := gen_random_uuid();
  pending_order uuid := gen_random_uuid();
  code_id uuid;
  n int;
  o jsonb;
  failed boolean;
begin
  insert into auth.users (id, aud, role, email, raw_user_meta_data) values
    (a, 'authenticated', 'authenticated', 'admin-test@example.test', '{"full_name":"Admin Test"}'),
    (m, 'authenticated', 'authenticated', 'member-test@example.test', '{"full_name":"Member Test"}');
  update public.profiles set role = 'admin' where id = a;

  insert into public.shop_products (slug, title, kind, price_satang, stock_qty)
  values ('admin-sql-test', 'Admin SQL Test', 'mug', 5000, 5);
  insert into public.discount_codes (code, kind, value) values ('ADMINSQL', 'percent', 10)
  returning id into code_id;
  insert into public.shop_orders (id, user_id, status, subtotal_satang, total_satang, stock_reserved, paid_at)
  values (paid_order, m, 'paid', 5000, 5000, false, now());
  insert into public.shop_orders (id, user_id, status, subtotal_satang, total_satang, stock_reserved)
  values (pending_order, m, 'pending', 10000, 10000, true);
  insert into public.shop_order_items (order_id, product_slug, title, unit_price_satang, quantity)
  values (paid_order, 'admin-sql-test', 'Admin SQL Test', 5000, 1),
         (pending_order, 'admin-sql-test', 'Admin SQL Test', 5000, 2);

  -- 1. a member is refused everywhere
  perform set_config('request.jwt.claims', json_build_object('sub', m, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';

  failed := false;
  begin perform public.admin_overview(); exception when others then failed := sqlerrm = 'forbidden'; end;
  assert failed, 'member cannot read the overview';
  failed := false;
  begin perform public.admin_set_role(m, 'admin'); exception when others then failed := sqlerrm = 'forbidden'; end;
  assert failed, 'member cannot promote themselves';
  failed := false;
  begin perform * from public.admin_members(); exception when others then failed := sqlerrm = 'forbidden'; end;
  assert failed, 'member cannot list members';
  failed := false;
  begin perform public.admin_ship_order(paid_order, 'Kerry', 'TH1'); exception when others then failed := sqlerrm = 'forbidden'; end;
  assert failed, 'member cannot ship';
  failed := false;
  begin perform public.admin_cancel_order(pending_order); exception when others then failed := sqlerrm = 'forbidden'; end;
  assert failed, 'member cannot cancel as admin';

  select count(*) into n from public.discount_codes;
  assert n = 0, 'member sees no discount codes';
  select count(*) into n from public.shop_orders where id = paid_order;
  assert n = 1, 'member still sees their own order';
  failed := false;
  begin
    insert into public.contents (category, character_type, title) values ('situation', 'INFP', 'x');
  exception when insufficient_privilege then failed := true; end;
  assert failed, 'member cannot write contents';
  -- the column grant exists for admins; RLS turns a member's update into zero rows
  update public.shop_products set stock_qty = 999 where slug = 'admin-sql-test';
  update public.contents set title = 'Hacked' where id = (select min(id) from public.contents);
  execute 'reset role';
  assert not exists (select 1 from public.contents where title = 'Hacked'), 'member cannot edit contents';
  assert (select stock_qty from public.shop_products where slug = 'admin-sql-test') = 5, 'member cannot edit products';

  -- 2. an admin
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';

  o := public.admin_overview();
  assert (o ->> 'to_ship')::int >= 1, 'overview counts the paid order to ship';
  assert o ? 'revenue_30d_satang' and o ? 'members_30d' and o ? 'posts_no_picture', 'overview keys';

  select count(*) into n from public.admin_members('member-test@', 10, 0);
  assert n = 1, 'search finds the member by email';
  assert (select email from public.admin_members('Member Test', 10, 0) limit 1) = 'member-test@example.test', 'search by name';

  failed := false;
  begin perform public.admin_set_role(a, 'user'); exception when others then failed := sqlerrm = 'own_role'; end;
  assert failed, 'admin cannot change their own role';
  perform public.admin_set_role(m, 'admin');
  assert (select role from public.profiles where id = m) = 'admin', 'admin promotes a member';
  perform public.admin_set_role(m, 'user');

  failed := false;
  begin perform public.admin_ship_order(pending_order, 'Kerry', 'TH1'); exception when others then failed := sqlerrm = 'not_paid'; end;
  assert failed, 'a pending order cannot ship';
  failed := false;
  begin perform public.admin_ship_order(paid_order, 'Kerry', '  '); exception when others then failed := sqlerrm = 'tracking_required'; end;
  assert failed, 'tracking number is required';
  perform public.admin_ship_order(paid_order, 'Kerry', 'TH123');
  assert (select fulfillment_status = 'shipped' and tracking_number = 'TH123' and shipped_at is not null
          from public.shop_orders where id = paid_order), 'order shipped';
  assert exists (select 1 from public.shop_order_events where order_id = paid_order and kind = 'shipped' and actor = 'admin'),
    'shipping is logged';

  assert public.admin_cancel_order(pending_order), 'admin cancels a pending order';
  assert not public.admin_cancel_order(pending_order), 'a second cancel does nothing';
  assert (select stock_qty from public.shop_products where slug = 'admin-sql-test') = 7, 'stock comes back once';

  select count(*) into n from public.discount_codes where id = code_id;
  assert n = 1, 'admin reads discount codes';
  failed := false;
  begin update public.discount_codes set used_count = 0 where id = code_id;
  exception when insufficient_privilege then failed := true; end;
  assert failed, 'used_count cannot be edited';
  update public.discount_codes set active = false, max_uses = 3 where id = code_id;
  insert into public.discount_codes (code, kind, value) values ('ADMINSQL2', 'amount', 2000);

  update public.shop_products set stock_qty = 9, active = false where slug = 'admin-sql-test';
  select count(*) into n from public.shop_products where slug = 'admin-sql-test';
  assert n = 1, 'admin sees products that are not on sale';
  failed := false;
  begin update public.shop_products set slug = 'renamed' where slug = 'admin-sql-test';
  exception when insufficient_privilege then failed := true; end;
  assert failed, 'slug cannot change';
  insert into public.shop_product_images (product_slug, path, sort_order) values ('admin-sql-test', 'x/1.jpg', 1);

  insert into public.contents (category, character_type, title) values ('situation', 'INFP', 'admin post')
  returning id into n;
  update public.contents set title = 'edited' where id = n;
  delete from public.contents where id = n;
  execute 'reset role';

  assert (select not active and max_uses = 3 from public.discount_codes where id = code_id), 'code edited';
  -- a used code can be deleted; the order keeps the code's name and its discount, only the link goes
  update public.discount_codes set used_count = 1 where id = code_id;
  update public.shop_orders set discount_code = 'ADMINSQL', discount_code_id = code_id where id = paid_order;
  execute 'set local role authenticated';
  delete from public.discount_codes where id = code_id;
  execute 'reset role';
  assert not exists (select 1 from public.discount_codes where id = code_id), 'a used code is deleted';
  assert (select discount_code = 'ADMINSQL' and discount_code_id is null from public.shop_orders where id = paid_order),
    'the order keeps the code name';
  -- a member still cannot delete codes
  insert into public.discount_codes (code, kind, value) values ('ADMINSQL3', 'percent', 5);
  perform set_config('request.jwt.claims', json_build_object('sub', m, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  delete from public.discount_codes where code = 'ADMINSQL3';
  execute 'reset role';
  assert exists (select 1 from public.discount_codes where code = 'ADMINSQL3'), 'member cannot delete codes';

  raise exception 'TEST_OK';
end;
$$;
