-- Run with MCP execute_sql. Passing = error message "TEST_OK" (everything rolled back).
do $$
declare
  a uuid := gen_random_uuid();
  o_old uuid;
  o_new uuid;
  o_sess uuid;
  o_ancient uuid;
  o_paid uuid;
  n int;
  stock int;
  used int;
begin
  insert into auth.users (id, aud, role, email, raw_user_meta_data)
  values (a, 'authenticated', 'authenticated', 'a@shop-exp.test', '{}');
  insert into public.shop_products (slug, title, kind, price_satang, stock_qty, active, is_test)
  values ('zz-e', 'E', 'sticker', 5000, 10, true, false);
  insert into public.discount_codes (code, kind, value, max_uses, used_count, active)
  values ('ZZEXP', 'amount', 500, 5, 0, true);

  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
  o_old := public.shop_place_order('[{"slug":"zz-e","quantity":2}]', 'ZZEXP');
  o_new := public.shop_place_order('[{"slug":"zz-e","quantity":1}]', null);
  o_sess := public.shop_place_order('[{"slug":"zz-e","quantity":1}]', null);
  o_ancient := public.shop_place_order('[{"slug":"zz-e","quantity":1}]', null);
  o_paid := public.shop_place_order('[{"slug":"zz-e","quantity":1}]', null);
  assert (select stock_qty from public.shop_products where slug = 'zz-e') = 4, 'stock held';

  update public.shop_orders set stripe_session_id = 'zz-s1' where id = o_sess;
  update public.shop_orders set stripe_session_id = 'zz-s2', created_at = now() - interval '61 minutes' where id = o_ancient;
  update public.shop_orders set status = 'paid', created_at = now() - interval '3 days' where id = o_paid;
  update public.shop_orders set created_at = now() - interval '61 minutes' where id = o_old;
  update public.shop_orders set created_at = now() - interval '59 minutes' where id = o_new;
  update public.shop_orders set created_at = now() - interval '30 minutes' where id = o_sess;

  n := private.expire_stale_orders();
  assert n = 2, 'expired the sessionless old order and the one with a session, got ' || n;
  assert (select status from public.shop_orders where id = o_old) = 'canceled', 'old sessionless canceled';
  assert (select status from public.shop_orders where id = o_ancient) = 'canceled', 'old order with a session canceled';
  assert (select status from public.shop_orders where id = o_new) = 'pending', 'order under an hour stays';
  assert (select status from public.shop_orders where id = o_sess) = 'pending', 'session order within the hour stays';
  assert (select status from public.shop_orders where id = o_paid) = 'paid', 'paid stays';
  select stock_qty into stock from public.shop_products where slug = 'zz-e';
  assert stock = 7, 'stock given back for 2 + 1 units, got ' || stock;
  select used_count into used from public.discount_codes where code = 'ZZEXP';
  assert used = 0, 'code use given back';
  assert (select count(*) from public.shop_order_events where order_id = o_old and kind = 'canceled' and actor = 'expiry') = 1, 'event logged';

  assert private.expire_stale_orders() = 0, 'second run does nothing (once only)';
  assert (select stock_qty from public.shop_products where slug = 'zz-e') = 7, 'stock not given back twice';

  raise exception 'TEST_OK';
end $$;
