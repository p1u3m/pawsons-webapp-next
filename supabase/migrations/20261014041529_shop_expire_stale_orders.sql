-- Pending orders hold stock and a code use. Cancel the ones nobody is going to pay.
--  * No Stripe session after 15 minutes: the checkout never started (crash, or a direct RPC call).
--    Stripe sends no event for these, so nothing else would ever release them.
--  * With a session: Stripe expires it after 24 hours and the webhook cancels the order.
--    This is only the backstop, 48 hours, for a missed webhook.
create function private.expire_stale_orders()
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
    where o.status = 'pending'
      and ((o.stripe_session_id is null and o.created_at < now() - interval '15 minutes')
        or o.created_at < now() - interval '48 hours')
    order by o.created_at
    for update skip locked
  loop
    if private.cancel_order(v_id, 'expiry') then v_count := v_count + 1; end if;
  end loop;
  return v_count;
end;
$$;
revoke all on function private.expire_stale_orders() from public, anon, authenticated;

create extension if not exists pg_cron;
select cron.schedule('shop-expire-stale-orders', '*/5 * * * *', 'select private.expire_stale_orders()');
