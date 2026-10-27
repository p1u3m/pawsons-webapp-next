-- Admins may delete any discount code, used or not. An order keeps its own copy of what it was
-- given (discount_code and discount_satang), so deleting a code only unlinks it: the history,
-- totals and Stripe amounts stay exactly as they were. Cancelling such an order afterwards gives
-- no use back to a code that is gone (private.cancel_order skips a null code id).
alter table public.shop_orders drop constraint shop_orders_discount_code_id_fkey;
alter table public.shop_orders add constraint shop_orders_discount_code_id_fkey
  foreign key (discount_code_id) references public.discount_codes (id) on delete set null;

drop policy discount_codes_delete_unused_admin on public.discount_codes;
create policy discount_codes_delete_admin on public.discount_codes
  for delete to authenticated using ((select private.is_admin()));
