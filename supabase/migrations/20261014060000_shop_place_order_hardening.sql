-- Two holes in shop_place_order, both reachable by calling the RPC directly:
--  * live mode came from the caller (p_live), so a member could pass false and hold stock of test products.
--    The mode now lives in the database, where only the owner can change it.
--  * nothing limited how many unpaid orders one member could hold, so a loop of calls could keep
--    a product's whole stock reserved. A member may hold at most 5 pending orders.
--
-- Going live: update private.shop_settings set live = true;  (together with STRIPE_MODE=live)
create table private.shop_settings (
  singleton boolean primary key default true check (singleton),
  live boolean not null default false
);
insert into private.shop_settings (singleton, live) values (true, false);
alter table private.shop_settings enable row level security;
revoke all on private.shop_settings from public, anon, authenticated;

drop function public.shop_place_order(jsonb, text, boolean);

create function public.shop_place_order(p_items jsonb, p_code text default null)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_id uuid := gen_random_uuid();
  v_live boolean;
  v_email text;
  v_total integer := 0;
  v_discount integer := 0;
  v_code_id uuid;
  v_code text;
  v_kind text;
  v_value integer;
  l_item record;
  prod record;
begin
  if v_uid is null then
    raise exception 'not_signed_in' using errcode = 'P0001';
  end if;
  -- One order at a time per member, so two parallel calls cannot both pass the limit below.
  perform pg_advisory_xact_lock(hashtextextended(v_uid::text, 0));
  if (select count(*) from public.shop_orders o where o.user_id = v_uid and o.status = 'pending') >= 5 then
    raise exception 'too_many_pending' using errcode = 'P0001';
  end if;
  select s.live into v_live from private.shop_settings s;
  select u.email into v_email from auth.users u where u.id = v_uid;
  insert into public.shop_orders (id, user_id, email, subtotal_satang, total_satang)
  values (v_id, v_uid, v_email, 0, 0);

  -- Lock products in slug order so two carts never wait on each other in a circle.
  for l_item in select * from private.cart_lines(p_items) order by slug loop
    update public.shop_products p set stock_qty = p.stock_qty - l_item.quantity
    where p.slug = l_item.slug and p.active and p.stock_qty >= l_item.quantity
      and (not coalesce(v_live, true) or not p.is_test)
    returning p.slug, p.title, p.price_satang into prod;
    if not found then
      raise exception 'unavailable' using errcode = 'P0001', detail = l_item.slug;
    end if;
    insert into public.shop_order_items (order_id, product_slug, title, unit_price_satang, quantity)
    values (v_id, prod.slug, prod.title, prod.price_satang, l_item.quantity);
    v_total := v_total + prod.price_satang * l_item.quantity;
  end loop;
  if v_total = 0 then
    raise exception 'unavailable' using errcode = 'P0001';
  end if;

  if nullif(btrim(coalesce(p_code, '')), '') is not null then
    update public.discount_codes d set used_count = d.used_count + 1
    where d.code = upper(btrim(p_code)) and d.active
      and (d.expires_at is null or d.expires_at > now())
      and (d.max_uses is null or d.used_count < d.max_uses)
    returning d.id, d.code, d.kind, d.value into v_code_id, v_code, v_kind, v_value;
    if not found then
      raise exception 'invalid_code' using errcode = 'P0001';
    end if;
    v_discount := private.discount_amount(v_kind, v_value, v_total);
  end if;

  update public.shop_orders
  set subtotal_satang = v_total, discount_satang = v_discount, total_satang = v_total - v_discount,
      discount_code = v_code, discount_code_id = v_code_id
  where id = v_id;
  insert into public.shop_order_events (order_id, kind, actor) values (v_id, 'created', 'customer');
  return v_id;
end;
$$;
revoke all on function public.shop_place_order(jsonb, text) from public, anon, authenticated;
grant execute on function public.shop_place_order(jsonb, text) to authenticated;
