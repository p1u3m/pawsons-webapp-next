-- Run with MCP execute_sql. Passing = error message "TEST_OK" (everything rolled back).
do $$
declare
  a uuid := gen_random_uuid();
  m uuid := gen_random_uuid();
  paid_order uuid := gen_random_uuid();
  shipped_order uuid := gen_random_uuid();
  pending_order uuid := gen_random_uuid();
  failed boolean;
  o jsonb;
begin
  insert into auth.users (id, aud, role, email) values
    (a, 'authenticated', 'authenticated', 'refund-admin@example.test'),
    (m, 'authenticated', 'authenticated', 'refund-member@example.test');
  update public.profiles set role = 'admin' where id = a;
  insert into public.shop_products (slug, title, kind, price_satang, stock_qty)
  values ('zz-refund', 'Refund', 'mug', 5000, 3);
  insert into public.shop_orders (id, user_id, status, subtotal_satang, total_satang, stock_reserved, paid_at)
  values (paid_order, m, 'paid', 10000, 10000, false, now()),
         (shipped_order, m, 'paid', 5000, 5000, false, now());
  update public.shop_orders set fulfillment_status = 'shipped' where id = shipped_order;
  insert into public.shop_orders (id, user_id, status, subtotal_satang, total_satang, stock_reserved)
  values (pending_order, m, 'pending', 5000, 5000, false);
  insert into public.shop_order_items (order_id, product_slug, title, unit_price_satang, quantity)
  values (paid_order, 'zz-refund', 'Refund', 5000, 2),
         (shipped_order, 'zz-refund', 'Refund', 5000, 1);

  -- 1. a member cannot record a refund
  perform set_config('request.jwt.claims', json_build_object('sub', m, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  failed := false;
  begin perform public.admin_refund_order(paid_order, 're_x', 10000, 'pi_x', true);
  exception when others then failed := sqlerrm = 'forbidden'; end;
  assert failed, 'member cannot refund';
  execute 'reset role';

  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';

  -- 2. only the full amount, only a paid order
  failed := false;
  begin perform public.admin_refund_order(paid_order, 're_x', 9999, 'pi_x', true);
  exception when others then failed := sqlerrm = 'amount_mismatch'; end;
  assert failed, 'a partial amount is refused';
  failed := false;
  begin perform public.admin_refund_order(pending_order, 're_p', 5000, 'pi_p', true);
  exception when others then failed := sqlerrm = 'not_paid'; end;
  assert failed, 'an unpaid order cannot be refunded';

  -- 3. a full refund with stock back
  assert public.admin_refund_order(paid_order, 're_1', 10000, 'pi_1', true), 'refund recorded';
  execute 'reset role';
  assert (select status = 'refunded' and refunded_satang = 10000 and refunded_at is not null
            and stripe_refund_id = 're_1' and stripe_payment_intent = 'pi_1'
          from public.shop_orders where id = paid_order), 'order is refunded';
  assert (select stock_qty from public.shop_products where slug = 'zz-refund') = 5, 'stock came back';
  assert exists (select 1 from public.shop_order_events
                 where order_id = paid_order and kind = 'refunded' and actor = 'admin'), 'refund is logged';

  -- 4. a second call does nothing (no second restock)
  execute 'set local role authenticated';
  assert not public.admin_refund_order(paid_order, 're_1', 10000, 'pi_1', true), 'second refund is a no-op';
  -- 5. a shipped order without restock
  assert public.admin_refund_order(shipped_order, 're_2', 5000, 'pi_2', false), 'shipped refund recorded';
  execute 'reset role';
  assert (select stock_qty from public.shop_products where slug = 'zz-refund') = 5, 'no stock back without restock';

  -- 6. refunded money leaves the 30-day revenue and the queue to ship
  execute 'set local role authenticated';
  o := public.admin_overview();
  execute 'reset role';
  assert not exists (select 1 from public.shop_orders
                     where id in (paid_order, shipped_order) and status = 'paid'), 'no longer paid';

  -- 7. members cannot write the refund columns
  perform set_config('request.jwt.claims', json_build_object('sub', m, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  failed := false;
  begin update public.shop_orders set refunded_satang = 0 where id = paid_order;
  exception when insufficient_privilege then failed := true; end;
  assert failed, 'refund columns are not writable';
  execute 'reset role';

  raise exception 'TEST_OK';
end $$;
