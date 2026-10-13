-- A visitor who is not signed in may see prices, but may not test discount codes:
-- the quote is the one function open to the public, and an open code check can be used to guess codes.
-- The answer is the same for every code, so it also tells a visitor nothing about which codes exist.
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
      where d.code = upper(btrim(p_code)) and d.active
        and (d.expires_at is null or d.expires_at > now())
        and (d.max_uses is null or d.used_count < d.max_uses);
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
revoke all on function public.shop_quote(jsonb, text) from public, anon, authenticated;
grant execute on function public.shop_quote(jsonb, text) to anon, authenticated;
