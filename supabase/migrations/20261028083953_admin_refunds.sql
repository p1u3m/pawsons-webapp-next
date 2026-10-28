-- Refunds from the admin order page. Stripe refunds the money first (the app action, with an
-- idempotency key per order); this records it: paid -> refunded once, for exactly the order total,
-- with the stock given back when asked. Refunded money is no longer "paid", so it leaves the
-- 30-day revenue and the queue to ship by itself.
alter table public.shop_orders drop constraint shop_orders_status_check;
alter table public.shop_orders add constraint shop_orders_status_check
  check (status in ('pending', 'paid', 'canceled', 'refunded'));

alter table public.shop_orders
  add column refunded_satang integer check (refunded_satang >= 0),
  add column refunded_at timestamptz,
  add column stripe_refund_id text unique,
  add column stripe_payment_intent text;
alter table public.shop_orders add constraint order_refund_adds_up
  check (refunded_satang is null or refunded_satang <= total_satang);

create function public.admin_refund_order(p_order_id uuid, p_refund_id text, p_amount integer,
  p_payment_intent text, p_restock boolean)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_status text;
  v_total integer;
begin
  perform private.require_admin();
  select o.status, o.total_satang into v_status, v_total
  from public.shop_orders o where o.id = p_order_id for update;
  if v_status = 'refunded' then
    return false;
  end if;
  if v_status is distinct from 'paid' then
    raise exception 'not_paid' using errcode = 'P0001';
  end if;
  if p_amount is distinct from v_total then
    raise exception 'amount_mismatch' using errcode = 'P0001';
  end if;
  if nullif(btrim(coalesce(p_refund_id, '')), '') is null then
    raise exception 'refund_required' using errcode = 'P0001';
  end if;

  update public.shop_orders
  set status = 'refunded', refunded_satang = p_amount, refunded_at = now(),
      stripe_refund_id = p_refund_id,
      stripe_payment_intent = coalesce(nullif(btrim(coalesce(p_payment_intent, '')), ''), stripe_payment_intent)
  where id = p_order_id;

  -- A deleted product simply gets nothing back (no row to update).
  if p_restock then
    update public.shop_products p set stock_qty = p.stock_qty + i.quantity
    from public.shop_order_items i
    where i.order_id = p_order_id and i.product_slug = p.slug;
  end if;

  insert into public.shop_order_events (order_id, kind, actor) values (p_order_id, 'refunded', 'admin');
  return true;
end;
$$;
revoke all on function public.admin_refund_order(uuid, text, integer, text, boolean) from public, anon, authenticated;
grant execute on function public.admin_refund_order(uuid, text, integer, text, boolean) to authenticated;
