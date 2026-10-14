-- Run with MCP execute_sql. Passing = error message "TEST_OK" (everything rolled back).
do $$
declare
  a uuid := gen_random_uuid();
  b uuid := gen_random_uuid();
  q jsonb;
  oid uuid;
  oid2 uuid;
  res text;
  flag boolean;
  n int;
begin
  insert into auth.users (id, aud, role, email, raw_user_meta_data) values
    (a, 'authenticated', 'authenticated', 'a@shop-fn.test', '{}'),
    (b, 'authenticated', 'authenticated', 'b@shop-fn.test', '{}');
  insert into public.shop_products (slug, title, kind, price_satang, stock_qty, active, is_test) values
    ('zz-a', 'A', 'sticker', 5000, 5, true, false),
    ('zz-b', 'B', 'postcard', 8000, 2, true, true),
    ('zz-r', 'R', 'sticker', 5999, 9, true, false),
    ('zz-off', 'Off', 'sticker', 5000, 9, false, false);
  insert into public.discount_codes (code, kind, value, max_uses, used_count, expires_at, active) values
    ('ZZPCT10', 'percent', 10, null, 0, null, true),
    ('ZZAMT500', 'amount', 500, null, 0, null, true),
    ('ZZBIG', 'amount', 999999, null, 0, null, true),
    ('ZZUSED', 'amount', 500, 1, 1, null, true),
    ('ZZOLD', 'amount', 500, null, 0, now() - interval '1 day', true),
    ('ZZLIM', 'amount', 500, 1, 0, null, true);

  -- 1. quote: totals, codes, rounding, stock, bad input
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
  q := public.shop_quote('[{"slug":"zz-a","quantity":2},{"slug":"zz-b","quantity":1}]', null);
  assert (q->>'subtotal_satang')::int = 18000, 'subtotal';
  assert (q->>'total_satang')::int = 18000, 'total without a code';
  assert jsonb_array_length(q->'lines') = 2, 'two lines';
  q := public.shop_quote('[{"slug":"zz-a","quantity":2},{"slug":"zz-b","quantity":1}]', 'ZZPCT10');
  assert (q->>'discount_satang')::int = 1800 and (q->>'total_satang')::int = 16200, 'percent code';
  q := public.shop_quote('[{"slug":"zz-a","quantity":2},{"slug":"zz-b","quantity":1}]', '  zzamt500 ');
  assert (q->>'discount_satang')::int = 500 and q->>'code' = 'ZZAMT500', 'amount code, any case, trimmed';
  q := public.shop_quote('[{"slug":"zz-a","quantity":2},{"slug":"zz-b","quantity":1}]', 'ZZBIG');
  assert (q->>'discount_satang')::int = 17000 and (q->>'total_satang')::int = 1000, 'discount leaves 10 baht';
  q := public.shop_quote('[{"slug":"zz-r","quantity":1}]', 'ZZPCT10');
  assert (q->>'discount_satang')::int = 599, '10% of 5999 rounds down to 599';
  for res in select unnest(array['ZZUSED', 'ZZOLD', 'NOPE12', 'bad code!']) loop
    q := public.shop_quote('[{"slug":"zz-a","quantity":1}]', res);
    assert q->>'code_error' = 'invalid_code' and (q->>'discount_satang')::int = 0, 'invalid code ' || res;
  end loop;
  q := public.shop_quote('[{"slug":"zz-b","quantity":3},{"slug":"zz-a","quantity":1}]', null);
  assert (q->>'subtotal_satang')::int = 5000, 'a line without enough stock is left out of the total';
  assert (select bool_and((l->>'ok')::boolean = ((l->>'available')::int >= (l->>'quantity')::int))
          from jsonb_array_elements(q->'lines') l), 'ok flags match stock';
  q := public.shop_quote('[{"slug":"zz-off","quantity":1},{"slug":"zz-gone","quantity":1}]', null);
  assert q->'missing' @> '["zz-off","zz-gone"]'::jsonb and jsonb_array_length(q->'lines') = 0, 'missing slugs';
  q := public.shop_quote('[{"slug":"zz-a","quantity":2},{"slug":"zz-a","quantity":3}]', null);
  assert jsonb_array_length(q->'lines') = 1 and (q->'lines'->0->>'quantity')::int = 5, 'duplicates merge';
  for res in select unnest(array[
      '{"a":1}', '[{"slug":"zz-a","quantity":0}]', '[{"slug":"zz-a","quantity":11}]',
      '[{"slug":"zz-a","quantity":"x"}]', '[{"slug":"Bad Slug","quantity":1}]', '[{"quantity":1}]',
      '[{"slug":"zz-a","quantity":6},{"slug":"zz-a","quantity":6}]', '[1]', 'null']) loop
    q := public.shop_quote(res::jsonb, null);
    assert q->>'error' = 'invalid_items', 'invalid items ' || res;
  end loop;

  -- 1b. a visitor who is not signed in gets prices but cannot test codes (no guessing codes anonymously)
  perform set_config('request.jwt.claims', '', true);
  q := public.shop_quote('[{"slug":"zz-a","quantity":2},{"slug":"zz-b","quantity":1}]', null);
  assert (q->>'total_satang')::int = 18000 and q->>'code_error' is null, 'a visitor sees prices';
  q := public.shop_quote('[{"slug":"zz-a","quantity":2},{"slug":"zz-b","quantity":1}]', 'ZZPCT10');
  assert q->>'code_error' = 'login_required', 'a visitor is asked to sign in, got ' || coalesce(q->>'code_error', 'null');
  assert (q->>'discount_satang')::int = 0 and q->>'code' is null and (q->>'total_satang')::int = 18000, 'a visitor gets no discount';
  q := public.shop_quote('[{"slug":"zz-a","quantity":1}]', 'NOPE12');
  assert q->>'code_error' = 'login_required', 'a wrong code tells a visitor nothing more than a right one';
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);

  -- 2. visitors cannot place or cancel orders, and members cannot mark paid
  execute 'set local role anon';
  begin perform public.shop_place_order('[{"slug":"zz-a","quantity":1}]', null);
    raise exception 'FAIL: anon placed an order';
  exception when insufficient_privilege then null; end;
  execute 'reset role';

  -- 3. place an order: stock, totals, snapshot, code count, history
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  oid := public.shop_place_order('[{"slug":"zz-a","quantity":2}]', 'ZZPCT10');
  begin perform public.shop_mark_paid(oid, 'cs_x', 9000, null, null, null, null);
    raise exception 'FAIL: member marked an order paid';
  exception when insufficient_privilege then null; end;
  execute 'reset role';
  assert (select stock_qty from public.shop_products where slug = 'zz-a') = 3, 'stock reserved';
  assert (select subtotal_satang from public.shop_orders where id = oid) = 10000, 'order subtotal';
  assert (select discount_satang from public.shop_orders where id = oid) = 1000, 'order discount';
  assert (select total_satang from public.shop_orders where id = oid) = 9000, 'order total';
  assert (select discount_code from public.shop_orders where id = oid) = 'ZZPCT10', 'order code';
  assert (select user_id from public.shop_orders where id = oid) = a, 'order owner';
  assert (select email from public.shop_orders where id = oid) = 'a@shop-fn.test', 'email from the account';
  assert (select unit_price_satang from public.shop_order_items where order_id = oid) = 5000, 'price snapshot';
  assert (select used_count from public.discount_codes where code = 'ZZPCT10') = 1, 'code counted';
  assert (select count(*) from public.shop_order_events where order_id = oid and kind = 'created') = 1, 'created event';

  -- 4. an order that cannot be filled changes nothing at all
  execute 'set local role authenticated';
  res := null;
  begin perform public.shop_place_order('[{"slug":"zz-a","quantity":2},{"slug":"zz-b","quantity":3}]', 'ZZAMT500');
  exception when raise_exception then res := sqlerrm; end;
  assert res = 'unavailable', 'too many of one product, got ' || coalesce(res, 'null');
  res := null;
  begin perform public.shop_place_order('[{"slug":"zz-a","quantity":1}]', 'ZZUSED');
  exception when raise_exception then res := sqlerrm; end;
  assert res = 'invalid_code', 'used-up code, got ' || coalesce(res, 'null');
  res := null;
  begin perform public.shop_place_order('[{"slug":"zz-off","quantity":1}]', null);
  exception when raise_exception then res := sqlerrm; end;
  assert res = 'unavailable', 'inactive product';
  res := null;
  execute 'reset role';
  update private.shop_settings set live = true;
  execute 'set local role authenticated';
  begin perform public.shop_place_order('[{"slug":"zz-b","quantity":1}]', null);
  exception when raise_exception then res := sqlerrm; end;
  assert res = 'unavailable', 'a test product cannot be bought in live mode';
  execute 'reset role';
  update private.shop_settings set live = false;
  execute 'set local role authenticated';
  begin perform public.shop_place_order('[{"slug":"zz-b","quantity":1}]', null);
    raise exception 'ROLLBACK_PROBE';
  exception when raise_exception then res := sqlerrm; end;
  assert res = 'ROLLBACK_PROBE', 'a test product can be bought outside live mode, got ' || coalesce(res, 'null');
  res := null;
  -- a member holds at most 5 unpaid orders (the probe is rolled back by its own handler)
  begin
    for n in 1..4 loop perform public.shop_place_order('[{"slug":"zz-r","quantity":1}]', null); end loop;
    begin perform public.shop_place_order('[{"slug":"zz-r","quantity":1}]', null);
    exception when raise_exception then res := sqlerrm; end;
    raise exception 'ROLLBACK_PROBE';
  exception when raise_exception then null; end;
  assert res = 'too_many_pending', 'sixth pending order, got ' || coalesce(res, 'null');
  res := null;
  begin perform public.shop_place_order('[{"slug":"zz-a","quantity":99}]', null);
  exception when raise_exception then res := sqlerrm; end;
  assert res = 'invalid_items', 'quantity out of range';
  execute 'reset role';
  assert (select stock_qty from public.shop_products where slug = 'zz-a') = 3, 'stock untouched by failures';
  assert (select stock_qty from public.shop_products where slug = 'zz-b') = 2, 'other stock untouched';
  assert (select used_count from public.discount_codes where code = 'ZZAMT500') = 0, 'code not counted by a failure';
  assert (select count(*) from public.shop_orders where user_id = a) = 1, 'no half-made orders';

  -- 5. attach a Stripe session once, only to your own pending order
  execute 'set local role authenticated';
  assert public.shop_attach_session(oid, 'cs_test_1', 'https://pay.test/1') = true, 'attach';
  assert public.shop_attach_session(oid, 'cs_test_2', 'https://pay.test/2') = false, 'attach only once';
  execute 'reset role';
  perform set_config('request.jwt.claims', json_build_object('sub', b, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  assert public.shop_attach_session(oid, 'cs_test_3', 'https://pay.test/3') = false, 'not your order';
  assert public.shop_cancel_my_order(oid) = false, 'cannot cancel someone else''s order';
  execute 'reset role';
  assert (select status from public.shop_orders where id = oid) = 'pending', 'still pending';

  -- 6. cancel: stock and the code use come back once
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  assert public.shop_cancel_my_order(oid) = true, 'owner cancels';
  assert public.shop_cancel_my_order(oid) = false, 'second cancel does nothing';
  execute 'reset role';
  assert (select status from public.shop_orders where id = oid) = 'canceled', 'canceled';
  assert (select stock_qty from public.shop_products where slug = 'zz-a') = 5, 'stock returned once';
  assert (select used_count from public.discount_codes where code = 'ZZPCT10') = 0, 'code use returned once';
  assert (select count(*) from public.shop_order_events where order_id = oid and kind = 'canceled') = 1, 'canceled event';

  -- 7. payment confirmation by the webhook (service role only)
  execute 'set local role authenticated';
  oid2 := public.shop_place_order('[{"slug":"zz-a","quantity":1}]', null);
  assert public.shop_attach_session(oid2, 'cs_test_pay', 'https://pay.test/pay') = true, 'attach second order';
  execute 'reset role';
  execute 'set local role service_role';
  assert public.shop_mark_paid(gen_random_uuid(), 'cs_test_pay', 5000, null, null, null, null) = 'not_found', 'unknown order';
  assert public.shop_mark_paid(oid2, 'cs_other', 5000, null, null, null, null) = 'session_mismatch', 'wrong session';
  assert public.shop_mark_paid(oid2, 'cs_test_pay', 4999, null, null, null, null) = 'amount_mismatch', 'wrong amount';
  execute 'reset role';
  assert (select status from public.shop_orders where id = oid2) = 'pending', 'a wrong amount does not pay the order';
  assert (select count(*) from public.shop_order_events where order_id = oid2 and kind = 'amount_mismatch') = 1,
    'mismatch is recorded';
  execute 'set local role service_role';
  res := public.shop_mark_paid(oid2, 'cs_test_pay', 5000, 'buyer@x.test', 'Ada', '0812345678',
    '{"line1":"1 Road","city":"Bangkok","postal_code":"10110","country":"TH"}'::jsonb);
  assert res = 'paid', 'paid, got ' || res;
  assert public.shop_mark_paid(oid2, 'cs_test_pay', 5000, 'buyer@x.test', 'Ada', '0812345678', null) = 'already_paid',
    'a repeated confirmation changes nothing';
  assert public.shop_expire_order(oid2, 'cs_test_pay') = false, 'a paid order cannot expire';
  execute 'reset role';
  assert (select status from public.shop_orders where id = oid2) = 'paid', 'paid';
  assert (select customer_name from public.shop_orders where id = oid2) = 'Ada', 'name kept';
  assert (select shipping_address->>'postal_code' from public.shop_orders where id = oid2) = '10110', 'address kept';
  assert (select paid_at is not null from public.shop_orders where id = oid2), 'paid_at set';
  assert (select count(*) from public.shop_order_events where order_id = oid2 and kind = 'paid') = 1, 'one paid event';
  assert (select stock_qty from public.shop_products where slug = 'zz-a') = 4, 'paid keeps the stock taken';

  -- 8. expiry cancels a pending order; money that arrives after a cancel never re-opens it
  execute 'set local role authenticated';
  oid := public.shop_place_order('[{"slug":"zz-a","quantity":2}]', 'ZZLIM');
  assert public.shop_attach_session(oid, 'cs_test_exp', 'https://pay.test/exp') = true, 'attach third order';
  execute 'reset role';
  assert (select used_count from public.discount_codes where code = 'ZZLIM') = 1, 'limited code used';
  execute 'set local role service_role';
  assert public.shop_expire_order(oid, 'cs_wrong') = false, 'expire needs the matching session';
  assert public.shop_expire_order(oid, 'cs_test_exp') = true, 'expired';
  assert public.shop_expire_order(oid, 'cs_test_exp') = false, 'expired once';
  assert public.shop_mark_paid(oid, 'cs_test_exp', 9500, null, null, null, null) = 'canceled', 'paid after cancel';
  execute 'reset role';
  assert (select status from public.shop_orders where id = oid) = 'canceled', 'still canceled';
  assert (select count(*) from public.shop_order_events where order_id = oid and kind = 'paid_after_cancel') = 1,
    'paid_after_cancel is recorded';
  assert (select stock_qty from public.shop_products where slug = 'zz-a') = 4, 'expiry returned the stock';
  assert (select used_count from public.discount_codes where code = 'ZZLIM') = 0, 'expiry returned the code use';

  -- 9. members read only their own orders through RLS (quote and functions are not required for this)
  perform set_config('request.jwt.claims', json_build_object('sub', b, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  select count(*) into n from public.shop_orders;
  assert n = 0, 'b sees no orders, saw ' || n;
  execute 'reset role';

  -- 10. who may call what: the only public door is the quote; payment changes are the service role's alone
  assert (select count(*) from (values
      ('public.shop_quote(jsonb,text)', true, true, true),
      ('public.shop_place_order(jsonb,text)', false, true, true),
      ('public.shop_is_live()', false, true, true),
      ('public.shop_cancel_my_order(uuid)', false, true, true),
      ('public.shop_attach_session(uuid,text,text)', false, true, true),
      ('public.shop_mark_paid(uuid,text,integer,text,text,text,jsonb)', false, false, true),
      ('public.shop_expire_order(uuid,text)', false, false, true),
      ('private.cancel_order(uuid,text)', false, false, false),
      ('private.code_usable(public.discount_codes)', false, false, false)
    ) as t(fn, can_anon, can_member, can_service)
    where has_function_privilege('anon', t.fn, 'execute') = t.can_anon
      and has_function_privilege('authenticated', t.fn, 'execute') = t.can_member
      and has_function_privilege('service_role', t.fn, 'execute') = t.can_service) = 9,
    'function privileges differ from the design';

  raise exception 'TEST_OK';
end $$;
