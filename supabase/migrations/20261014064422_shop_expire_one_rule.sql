-- One rule for stale pending orders: older than 1 hour. A Checkout Session lives 31 minutes
-- (CHECKOUT_LIFETIME_SECONDS), so after an hour an order is dead whether or not it ever got a session:
--  * no session: the checkout never started (crash, or a direct RPC call); Stripe sends no event for it.
--  * a session: Stripe expired it long ago and the webhook should have cancelled the order; this is the
--    backstop for a missed webhook.
-- Before, these were two thresholds (15 minutes without a session, 48 hours with one), and the comment
-- said Stripe expires a session after 24 hours, which this shop does not use.
create or replace function private.expire_stale_orders()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
  v_count integer := 0;
begin
  for v_id in
    select o.id from public.shop_orders o
    where o.status = 'pending' and o.created_at < now() - interval '1 hour'
    order by o.created_at
    for update skip locked
  loop
    if private.cancel_order(v_id, 'expiry') then v_count := v_count + 1; end if;
  end loop;
  return v_count;
end;
$$;
