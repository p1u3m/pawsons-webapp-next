-- One definition of "this discount code can be used right now", shared by the quote and by placing an
-- order. Before, both spelled out active / expiry / max_uses on their own, so changing one rule meant
-- remembering to change two places. Behaviour is unchanged.
create function private.code_usable(d public.discount_codes)
returns boolean
language sql
stable
set search_path = ''
as $$
  select d.active
    and (d.expires_at is null or d.expires_at > now())
    and (d.max_uses is null or d.used_count < d.max_uses);
$$;
revoke all on function private.code_usable(public.discount_codes) from public, anon, authenticated;

create or replace function public.shop_quote(p_items jsonb, p_code text default null)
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
    if (select auth.uid()) is null then
      v_code_error := 'login_required';
    else
      select d.code, d.kind, d.value into v_code, v_kind, v_value
      from public.discount_codes d
      where d.code = upper(btrim(p_code)) and private.code_usable(d);
      if v_code is null then
        v_code_error := 'invalid_code';
      else
        v_discount := private.discount_amount(v_kind, v_value, v_sub);
      end if;
    end if;
  end if;

  return jsonb_build_object('error', null, 'lines', v_lines, 'missing', v_missing,
    'subtotal_satang', v_sub, 'discount_satang', v_discount, 'total_satang', v_sub - v_discount,
    'code', v_code, 'code_error', v_code_error);
end;
$$;

create or replace function public.shop_place_order(p_items jsonb, p_code text default null)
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
    where d.code = upper(btrim(p_code)) and private.code_usable(d)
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
