-- The app compares this with STRIPE_MODE before it places an order, so the two switches cannot disagree.
create function public.shop_is_live()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select s.live from private.shop_settings s), false);
$$;
revoke all on function public.shop_is_live() from public, anon, authenticated;
grant execute on function public.shop_is_live() to authenticated;
