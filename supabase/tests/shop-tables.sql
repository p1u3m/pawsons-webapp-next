-- Run with MCP execute_sql. Passing = error message "TEST_OK" (everything rolled back).
do $$
declare
  a uuid := gen_random_uuid();
  b uuid := gen_random_uuid();
  oid uuid := gen_random_uuid();
  n int;
begin
  insert into auth.users (id, aud, role, email, raw_user_meta_data) values
    (a, 'authenticated', 'authenticated', 'a@shop-tables.test', '{}'),
    (b, 'authenticated', 'authenticated', 'b@shop-tables.test', '{}');
  insert into public.shop_products (slug, title, kind, price_satang, stock_qty, active) values
    ('zz-on', 'On', 'sticker', 5900, 3, true),
    ('zz-off', 'Off', 'sticker', 5900, 3, false);
  insert into public.shop_orders (id, user_id, subtotal_satang, total_satang) values (oid, a, 5900, 5900);
  insert into public.shop_order_items (order_id, product_slug, title, unit_price_satang, quantity)
    values (oid, 'zz-on', 'On', 5900, 1);
  insert into public.shop_order_events (order_id, kind, actor) values (oid, 'created', 'customer');
  insert into public.discount_codes (code, kind, value) values ('ZZT1', 'amount', 500);

  -- 1. a visitor sees active products only and nothing else of the shop
  execute 'set local role anon';
  select count(*) into n from public.shop_products where slug like 'zz-%';
  assert n = 1, 'anon sees only the active product, saw ' || n;
  begin perform 1 from public.shop_orders limit 1; raise exception 'FAIL: anon read orders';
  exception when insufficient_privilege then null; end;
  begin perform 1 from public.shop_order_items limit 1; raise exception 'FAIL: anon read items';
  exception when insufficient_privilege then null; end;
  begin perform 1 from public.discount_codes limit 1; raise exception 'FAIL: anon read codes';
  exception when insufficient_privilege then null; end;
  begin update public.shop_products set stock_qty = 0; raise exception 'FAIL: anon wrote products';
  exception when insufficient_privilege then null; end;
  execute 'reset role';

  -- 2. a member sees their own order, items and history, and no one else's
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  assert (select count(*) from public.shop_orders where id = oid) = 1, 'owner sees the order';
  assert (select count(*) from public.shop_order_items where order_id = oid) = 1, 'owner sees items';
  assert (select count(*) from public.shop_order_events where order_id = oid) = 1, 'owner sees events';
  -- codes are granted for admins (RLS); a member reads none of them
  assert (select count(*) from public.discount_codes) = 0, 'member reads no codes';
  begin update public.shop_orders set status = 'paid'; raise exception 'FAIL: member wrote orders';
  exception when insufficient_privilege then null; end;
  begin insert into public.shop_products (slug, title, kind, price_satang) values ('zz-x', 'x', 'sticker', 5900);
    raise exception 'FAIL: member inserted a product';
  exception when insufficient_privilege then null; end;
  execute 'reset role';

  perform set_config('request.jwt.claims', json_build_object('sub', b, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  assert (select count(*) from public.shop_orders where id = oid) = 0, 'other member sees nothing';
  assert (select count(*) from public.shop_order_items where order_id = oid) = 0, 'other member sees no items';
  assert (select count(*) from public.shop_order_events where order_id = oid) = 0, 'other member sees no events';
  execute 'reset role';

  -- 3. the tables refuse bad data
  begin insert into public.shop_products (slug, title, kind, price_satang) values ('zz-cheap', 'x', 'sticker', 500);
    raise exception 'FAIL: price below 10 baht';
  exception when check_violation then null; end;
  begin insert into public.shop_products (slug, title, kind, price_satang) values ('cart', 'x', 'sticker', 5900);
    raise exception 'FAIL: slug cart accepted';
  exception when check_violation then null; end;
  begin insert into public.shop_products (slug, title, kind, price_satang) values ('Bad_Slug', 'x', 'sticker', 5900);
    raise exception 'FAIL: bad slug accepted';
  exception when check_violation then null; end;
  begin insert into public.shop_orders (user_id, subtotal_satang, discount_satang, total_satang) values (a, 5900, 100, 5900);
    raise exception 'FAIL: total that does not add up';
  exception when check_violation then null; end;
  begin insert into public.shop_orders (user_id, status, subtotal_satang, total_satang) values (a, 'weird', 5900, 5900);
    raise exception 'FAIL: unknown status';
  exception when check_violation then null; end;
  begin insert into public.discount_codes (code, kind, value) values ('ZZPCT', 'percent', 150);
    raise exception 'FAIL: percent above 100';
  exception when check_violation then null; end;
  begin insert into public.discount_codes (code, kind, value) values ('lower', 'amount', 500);
    raise exception 'FAIL: lower-case code';
  exception when check_violation then null; end;
  begin insert into public.shop_order_items (order_id, product_slug, title, unit_price_satang, quantity)
      values (oid, 'zz-on2', 'x', 5900, 11);
    raise exception 'FAIL: quantity above 10';
  exception when check_violation then null; end;

  -- 4. the image bucket is public for reading with a size limit
  assert (select public from storage.buckets where id = 'shop-product-images'), 'bucket is public';
  assert (select file_size_limit from storage.buckets where id = 'shop-product-images') = 5242880, 'bucket limit';

  raise exception 'TEST_OK';
end $$;
