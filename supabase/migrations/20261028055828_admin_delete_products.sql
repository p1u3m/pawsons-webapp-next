-- Admins may delete a product. Orders keep their own copy of each line (slug, title, price,
-- quantity), so history and totals stay; the product's extra pictures go with it (on delete
-- cascade). Switching a product off is still the way to stop selling it for a while.
create policy shop_products_delete_admin on public.shop_products
  for delete to authenticated using ((select private.is_admin()));
grant delete on public.shop_products to authenticated;
