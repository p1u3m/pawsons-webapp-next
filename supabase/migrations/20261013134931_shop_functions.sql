-- Money and order state live here and nowhere else. Callers send a slug and a quantity, never a price.

-- Cleans a cart: a JSON array of {slug, quantity} (1 to 10 each), duplicates merged, at most 10 per product.
create function private.cart_lines(p_items jsonb)
returns table (slug text, quantity integer)
language plpgsql
stable
set search_path = ''
as $$
begin
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) > 50 then
    raise exception 'invalid_items' using errcode = 'P0001';
  end if;
  if exists (
    select 1 from jsonb_array_elements(p_items) e
    where jsonb_typeof(e) <> 'object'
       or jsonb_typeof(e -> 'slug') is distinct from 'string'
       or jsonb_typeof(e -> 'quantity') is distinct from 'number'
       or not coalesce((e ->> 'slug') ~ '^[a-z0-9][a-z0-9-]{0,59}$', false)
       or not coalesce(
            case when (e ->> 'quantity') ~ '^[0-9]{1,2}$'
                 then (e ->> 'quantity')::integer between 1 and 10 end, false)
  ) then
    raise exception 'invalid_items' using errcode = 'P0001';
  end if;
  if exists (
    select 1 from jsonb_to_recordset(p_items) as x(slug text, quantity integer)
    group by x.slug having sum(x.quantity) > 10
  ) then
    raise exception 'invalid_items' using errcode = 'P0001';
  end if;
  return query
    select x.slug, sum(x.quantity)::integer
    from jsonb_to_recordset(p_items) as x(slug text, quantity integer)
    group by x.slug;
end;
$$;
revoke all on function private.cart_lines(jsonb) from public, anon, authenticated;

-- The one discount formula: percent rounds down, never more than leaves 10 baht to pay.
create function private.discount_amount(p_kind text, p_value integer, p_subtotal integer)
returns integer
language sql
immutable
set search_path = ''
as $$
  select greatest(0, least(
    case p_kind when 'percent' then (p_subtotal::bigint * p_value / 100)::integer else p_value end,
    p_subtotal - 1000));
$$;
revoke all on function private.discount_amount(text, integer, integer) from public, anon, authenticated;

-- What a cart costs right now. Read-only, used by the cart page.
create function public.shop_quote(p_items jsonb, p_code text default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_lines jsonb;
  v_missing jsonb;
  v_sub integer := 0;
  v_discount integer := 0;
  v_code text;
  v_kind text;
  v_value integer;
  v_code_error text;
begin
  begin
    perform 1 from private.cart_lines(p_items);
  exception when raise_exception then
    return jsonb_build_object('error', 'invalid_items', 'lines', '[]'::jsonb, 'missing', '[]'::jsonb,
      'subtotal_satang', 0, 'discount_satang', 0, 'total_satang', 0, 'code', null, 'code_error', null);
  end;

  select coalesce(jsonb_agg(jsonb_build_object(
      'slug', p.slug, 'title', p.title, 'kind', p.kind, 'character_type', p.character_type,
      'image_path', p.image_path, 'unit_price_satang', p.price_satang, 'quantity', c.quantity,
      'available', p.stock_qty, 'ok', p.stock_qty >= c.quantity,
      'line_total_satang', p.price_satang * c.quantity) order by c.slug), '[]'::jsonb)
  into v_lines
  from private.cart_lines(p_items) c
  join public.shop_products p on p.slug = c.slug and p.active;

  select coalesce(jsonb_agg(c.slug order by c.slug), '[]'::jsonb) into v_missing
  from private.cart_lines(p_items) c
  where not exists (select 1 from public.shop_products p where p.slug = c.slug and p.active);

  select coalesce(sum(p.price_satang * c.quantity), 0)::integer into v_sub
  from private.cart_lines(p_items) c
  join public.shop_products p on p.slug = c.slug and p.active
  where p.stock_qty >= c.quantity;

  if nullif(btrim(coalesce(p_code, '')), '') is not null then
    select d.code, d.kind, d.value into v_code, v_kind, v_value
    from public.discount_codes d
    where d.code = upper(btrim(p_code)) and d.active
      and (d.expires_at is null or d.expires_at > now())
      and (d.max_uses is null or d.used_count < d.max_uses);
    if v_code is null then
      v_code_error := 'invalid_code';
    else
      v_discount := private.discount_amount(v_kind, v_value, v_sub);
    end if;
  end if;

  return jsonb_build_object('error', null, 'lines', v_lines, 'missing', v_missing,
    'subtotal_satang', v_sub, 'discount_satang', v_discount, 'total_satang', v_sub - v_discount,
    'code', v_code, 'code_error', v_code_error);
end;
$$;
revoke all on function public.shop_quote(jsonb, text) from public, anon, authenticated;
grant execute on function public.shop_quote(jsonb, text) to anon, authenticated;

-- Gives stock and one use of the code back, once. Shared by every way an order can end unpaid.
create function private.cancel_order(p_order_id uuid, p_actor text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_reserved boolean;
  v_code_id uuid;
begin
  update public.shop_orders set status = 'canceled'
  where id = p_order_id and status = 'pending'
  returning stock_reserved, discount_code_id into v_reserved, v_code_id;
  if not found then return false; end if;
  if v_reserved then
    update public.shop_products p set stock_qty = p.stock_qty + i.quantity
    from public.shop_order_items i
    where i.order_id = p_order_id and i.product_slug = p.slug;
    update public.shop_orders set stock_reserved = false where id = p_order_id;
  end if;
  if v_code_id is not null then
    update public.discount_codes set used_count = greatest(used_count - 1, 0) where id = v_code_id;
  end if;
  insert into public.shop_order_events (order_id, kind, actor) values (p_order_id, 'canceled', p_actor);
  return true;
end;
$$;
revoke all on function private.cancel_order(uuid, text) from public, anon, authenticated;

-- Places an order for the signed-in member: takes the stock, counts the code, prices every line.
create function public.shop_place_order(p_items jsonb, p_code text default null, p_live boolean default false)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_id uuid := gen_random_uuid();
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
  select u.email into v_email from auth.users u where u.id = v_uid;
  insert into public.shop_orders (id, user_id, email, subtotal_satang, total_satang)
  values (v_id, v_uid, v_email, 0, 0);

  -- Lock products in slug order so two carts never wait on each other in a circle.
  for l_item in select * from private.cart_lines(p_items) order by slug loop
    update public.shop_products p set stock_qty = p.stock_qty - l_item.quantity
    where p.slug = l_item.slug and p.active and p.stock_qty >= l_item.quantity
      and (not p_live or not p.is_test)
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
revoke all on function public.shop_place_order(jsonb, text, boolean) from public, anon, authenticated;
grant execute on function public.shop_place_order(jsonb, text, boolean) to authenticated;

create function public.shop_cancel_my_order(p_order_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform 1 from public.shop_orders where id = p_order_id and user_id = (select auth.uid());
  if not found then return false; end if;
  return private.cancel_order(p_order_id, 'customer');
end;
$$;
revoke all on function public.shop_cancel_my_order(uuid) from public, anon, authenticated;
grant execute on function public.shop_cancel_my_order(uuid) to authenticated;

-- Remembers which Stripe session belongs to an order (once, for the owner).
create function public.shop_attach_session(p_order_id uuid, p_session_id text, p_url text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.shop_orders set stripe_session_id = p_session_id, stripe_checkout_url = p_url
  where id = p_order_id and user_id = (select auth.uid())
    and status = 'pending' and stripe_session_id is null;
  return found;
end;
$$;
revoke all on function public.shop_attach_session(uuid, text, text) from public, anon, authenticated;
grant execute on function public.shop_attach_session(uuid, text, text) to authenticated;

-- Webhook only: Stripe says the money arrived.
create function public.shop_mark_paid(
  p_order_id uuid, p_session_id text, p_amount_total integer,
  p_email text default null, p_name text default null, p_phone text default null,
  p_address jsonb default null)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  o public.shop_orders%rowtype;
begin
  select * into o from public.shop_orders where id = p_order_id for update;
  if not found then return 'not_found'; end if;
  if o.stripe_session_id is distinct from p_session_id then return 'session_mismatch'; end if;
  if o.status = 'paid' then return 'already_paid'; end if;
  if o.total_satang <> p_amount_total then
    insert into public.shop_order_events (order_id, kind, actor) values (p_order_id, 'amount_mismatch', 'stripe');
    return 'amount_mismatch';
  end if;
  if o.status = 'canceled' then
    insert into public.shop_order_events (order_id, kind, actor) values (p_order_id, 'paid_after_cancel', 'stripe');
    return 'canceled';
  end if;
  update public.shop_orders
  set status = 'paid', paid_at = now(), email = coalesce(p_email, email),
      customer_name = p_name, phone = p_phone, shipping_address = p_address
  where id = p_order_id;
  insert into public.shop_order_events (order_id, kind, actor) values (p_order_id, 'paid', 'stripe');
  return 'paid';
end;
$$;
revoke all on function public.shop_mark_paid(uuid, text, integer, text, text, text, jsonb)
  from public, anon, authenticated;
grant execute on function public.shop_mark_paid(uuid, text, integer, text, text, text, jsonb) to service_role;

-- Webhook only: the Stripe session ran out or its payment failed.
create function public.shop_expire_order(p_order_id uuid, p_session_id text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform 1 from public.shop_orders where id = p_order_id and stripe_session_id = p_session_id;
  if not found then return false; end if;
  return private.cancel_order(p_order_id, 'stripe');
end;
$$;
revoke all on function public.shop_expire_order(uuid, text) from public, anon, authenticated;
grant execute on function public.shop_expire_order(uuid, text) to service_role;
