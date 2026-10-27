-- Admin: who may see and change what. The database is the gate; the /admin pages only ask.
-- Plain edits go through RLS policies with column grants; anything with rules (orders, roles,
-- counts over private data) goes through admin_* functions that check private.is_admin() first.

-- Roles: an admin may change someone's role (through admin_set_role, the only path with a grant).
create or replace function private.protect_profile_role()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.role is distinct from old.role
     and (select auth.uid()) is not null
     and not private.is_admin() then
    raise exception 'role can only be changed by an administrator function'
      using errcode = '42501';
  end if;
  return new;
end;
$$;

-- Reads: one policy per table and role, so members keep seeing only their own rows.
drop policy shop_products_select_active on public.shop_products;
create policy shop_products_select_anon on public.shop_products
  for select to anon using (active);
create policy shop_products_select_auth on public.shop_products
  for select to authenticated using (active or (select private.is_admin()));

drop policy shop_product_images_select_on_sale on public.shop_product_images;
create policy shop_product_images_select_anon on public.shop_product_images
  for select to anon
  using (exists (select 1 from public.shop_products p where p.slug = product_slug and p.active));
create policy shop_product_images_select_auth on public.shop_product_images
  for select to authenticated
  using ((select private.is_admin())
    or exists (select 1 from public.shop_products p where p.slug = product_slug and p.active));

drop policy shop_orders_select_own on public.shop_orders;
create policy shop_orders_select_own_or_admin on public.shop_orders
  for select to authenticated
  using ((select auth.uid()) = user_id or (select private.is_admin()));

drop policy shop_order_items_select_own on public.shop_order_items;
create policy shop_order_items_select_own_or_admin on public.shop_order_items
  for select to authenticated
  using ((select private.is_admin()) or exists (
    select 1 from public.shop_orders o where o.id = order_id and o.user_id = (select auth.uid())));

drop policy shop_order_events_select_own on public.shop_order_events;
create policy shop_order_events_select_own_or_admin on public.shop_order_events
  for select to authenticated
  using ((select private.is_admin()) or exists (
    select 1 from public.shop_orders o where o.id = order_id and o.user_id = (select auth.uid())));

-- Products: admins add and edit. The slug is the product's address and what old orders point at,
-- so it never changes; there is no delete (switch `active` off instead).
create policy shop_products_insert_admin on public.shop_products
  for insert to authenticated with check ((select private.is_admin()));
create policy shop_products_update_admin on public.shop_products
  for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
grant insert (slug, title, description, kind, character_type, price_satang, stock_qty, active,
  is_test, sort_order, image_path) on public.shop_products to authenticated;
grant update (title, description, kind, character_type, price_satang, stock_qty, active,
  is_test, sort_order, image_path) on public.shop_products to authenticated;

create policy shop_product_images_insert_admin on public.shop_product_images
  for insert to authenticated with check ((select private.is_admin()));
create policy shop_product_images_update_admin on public.shop_product_images
  for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
create policy shop_product_images_delete_admin on public.shop_product_images
  for delete to authenticated using ((select private.is_admin()));
grant insert (product_slug, path, sort_order), update (path, sort_order), delete
  on public.shop_product_images to authenticated;

-- Posts.
create policy contents_insert_admin on public.contents
  for insert to authenticated with check ((select private.is_admin()));
create policy contents_update_admin on public.contents
  for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
create policy contents_delete_admin on public.contents
  for delete to authenticated using ((select private.is_admin()));
grant insert (category, character_type, situation_no, title, body_1, body_2, quote_author,
  cover_image_url, language) on public.contents to authenticated;
grant update (category, character_type, situation_no, title, body_1, body_2, quote_author,
  cover_image_url, language) on public.contents to authenticated;
grant delete on public.contents to authenticated;

-- Discount codes: how many times a code was used is counted by the order functions only.
-- A code that was ever used stays (orders point at it); switch it off instead.
create policy discount_codes_select_admin on public.discount_codes
  for select to authenticated using ((select private.is_admin()));
create policy discount_codes_insert_admin on public.discount_codes
  for insert to authenticated with check ((select private.is_admin()));
create policy discount_codes_update_admin on public.discount_codes
  for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
create policy discount_codes_delete_unused_admin on public.discount_codes
  for delete to authenticated using ((select private.is_admin()) and used_count = 0);
grant select on public.discount_codes to authenticated;
grant insert (code, kind, value, max_uses, expires_at, active),
  update (active, max_uses, expires_at), delete on public.discount_codes to authenticated;

-- Pictures: admins upload straight from the browser to the two public buckets.
create policy admin_images_insert on storage.objects
  for insert to authenticated
  with check (bucket_id in ('content-images', 'shop-product-images') and (select private.is_admin()));
create policy admin_images_update on storage.objects
  for update to authenticated
  using (bucket_id in ('content-images', 'shop-product-images') and (select private.is_admin()))
  with check (bucket_id in ('content-images', 'shop-product-images') and (select private.is_admin()));
create policy admin_images_delete on storage.objects
  for delete to authenticated
  using (bucket_id in ('content-images', 'shop-product-images') and (select private.is_admin()));

create function private.require_admin()
returns void
language plpgsql
stable
set search_path = ''
as $$
begin
  if not coalesce(private.is_admin(), false) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
end;
$$;
revoke all on function private.require_admin() from public, anon, authenticated;

-- The numbers on /admin.
create function public.admin_overview()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  since timestamptz := now() - interval '30 days';
begin
  perform private.require_admin();
  return jsonb_build_object(
    'to_ship', (select count(*) from public.shop_orders
                where status = 'paid' and fulfillment_status = 'unfulfilled'),
    'pending', (select count(*) from public.shop_orders where status = 'pending'),
    'revenue_30d_satang', (select coalesce(sum(total_satang), 0) from public.shop_orders
                           where status = 'paid' and paid_at >= since),
    'paid_30d', (select count(*) from public.shop_orders where status = 'paid' and paid_at >= since),
    'members', (select count(*) from public.profiles),
    'members_30d', (select count(*) from public.profiles where created_at >= since),
    'low_stock', (select count(*) from public.shop_products where active and stock_qty between 1 and 3),
    'sold_out', (select count(*) from public.shop_products where active and stock_qty = 0),
    'posts_no_picture', (select count(*) from public.contents where cover_image_url is null)
  );
end;
$$;
revoke all on function public.admin_overview() from public, anon, authenticated;
grant execute on function public.admin_overview() to authenticated;

-- Members with their sign-in email (which lives in auth.users), newest first.
create function public.admin_members(p_search text default null, p_limit integer default 30,
  p_offset integer default 0)
returns table (id uuid, display_name text, avatar_url text, email text, role text,
  created_at timestamptz, orders_paid bigint, total_count bigint)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_like text := '%' || replace(replace(replace(btrim(coalesce(p_search, '')), '\', '\\'), '%', '\%'),
    '_', '\_') || '%';
begin
  perform private.require_admin();
  return query
  select p.id, p.display_name, p.avatar_url, u.email::text, p.role, p.created_at,
    (select count(*) from public.shop_orders o where o.user_id = p.id and o.status = 'paid'),
    count(*) over ()
  from public.profiles p
  join auth.users u on u.id = p.id
  where v_like = '%%' or p.display_name ilike v_like or u.email ilike v_like
  order by p.created_at desc, p.id
  limit least(greatest(coalesce(p_limit, 30), 1), 100)
  offset greatest(coalesce(p_offset, 0), 0);
end;
$$;
revoke all on function public.admin_members(text, integer, integer) from public, anon, authenticated;
grant execute on function public.admin_members(text, integer, integer) to authenticated;

create function public.admin_set_role(p_user uuid, p_role text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform private.require_admin();
  if p_user = (select auth.uid()) then
    -- Keeps the last admin from locking everyone out by accident.
    raise exception 'own_role' using errcode = 'P0001';
  end if;
  if p_role not in ('user', 'admin') then
    raise exception 'invalid_role' using errcode = 'P0001';
  end if;
  update public.profiles set role = p_role where id = p_user;
  if not found then
    raise exception 'not_found' using errcode = 'P0001';
  end if;
end;
$$;
revoke all on function public.admin_set_role(uuid, text) from public, anon, authenticated;
grant execute on function public.admin_set_role(uuid, text) to authenticated;

-- Saves the parcel of a paid order. Saving again corrects the carrier or number.
create function public.admin_ship_order(p_order_id uuid, p_carrier text, p_tracking text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_status text;
  v_fulfillment text;
  v_tracking text := nullif(btrim(coalesce(p_tracking, '')), '');
begin
  perform private.require_admin();
  select o.status, o.fulfillment_status into v_status, v_fulfillment
  from public.shop_orders o where o.id = p_order_id for update;
  if v_status is distinct from 'paid' then
    raise exception 'not_paid' using errcode = 'P0001';
  end if;
  if v_tracking is null or char_length(v_tracking) > 60 then
    raise exception 'tracking_required' using errcode = 'P0001';
  end if;
  update public.shop_orders
  set fulfillment_status = 'shipped',
      carrier = left(nullif(btrim(coalesce(p_carrier, '')), ''), 40),
      tracking_number = v_tracking,
      shipped_at = coalesce(shipped_at, now())
  where id = p_order_id;
  insert into public.shop_order_events (order_id, kind, actor)
  values (p_order_id, case when v_fulfillment = 'shipped' then 'tracking_updated' else 'shipped' end, 'admin');
end;
$$;
revoke all on function public.admin_ship_order(uuid, text, text) from public, anon, authenticated;
grant execute on function public.admin_ship_order(uuid, text, text) to authenticated;

-- Cancels an unpaid order: stock and the code use come back once (private.cancel_order).
create function public.admin_cancel_order(p_order_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform private.require_admin();
  return private.cancel_order(p_order_id, 'admin');
end;
$$;
revoke all on function public.admin_cancel_order(uuid) from public, anon, authenticated;
grant execute on function public.admin_cancel_order(uuid) to authenticated;
