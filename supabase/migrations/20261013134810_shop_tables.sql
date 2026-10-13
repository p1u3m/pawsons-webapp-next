-- Shop: products, discount codes and orders. Read-only through the API;
-- every write goes through a function (next migration).
create function private.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
revoke all on function private.touch_updated_at() from public, anon, authenticated;

create table public.shop_products (
  slug text primary key
    check (slug ~ '^[a-z0-9][a-z0-9-]{0,59}$' and slug not in ('cart', 'orders', 'order-result')),
  title text not null check (char_length(btrim(title)) between 1 and 80),
  description text not null default '',
  kind text not null check (kind ~ '^[a-z0-9-]{1,30}$'),
  character_type text check (character_type ~ '^[EI][SN][TF][JP]$'),
  price_satang integer not null check (price_satang between 1000 and 10000000),
  stock_qty integer not null default 0 check (stock_qty >= 0),
  active boolean not null default true,
  is_test boolean not null default false,
  sort_order integer not null default 100,
  image_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger touch_shop_products before update on public.shop_products
  for each row execute function private.touch_updated_at();

create table public.discount_codes (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^[A-Z0-9_-]{3,32}$'),
  kind text not null check (kind in ('percent', 'amount')),
  value integer not null,
  max_uses integer check (max_uses > 0),
  used_count integer not null default 0 check (used_count >= 0),
  expires_at timestamptz,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  constraint discount_value_ok check (value > 0 and (kind <> 'percent' or value <= 100))
);

create table public.shop_orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id),
  email text,
  status text not null default 'pending' check (status in ('pending', 'paid', 'canceled')),
  subtotal_satang integer not null check (subtotal_satang >= 0),
  discount_satang integer not null default 0 check (discount_satang >= 0),
  total_satang integer not null check (total_satang >= 0),
  discount_code text,
  discount_code_id uuid references public.discount_codes (id),
  stock_reserved boolean not null default true,
  stripe_session_id text unique,
  stripe_checkout_url text,
  customer_name text,
  phone text,
  shipping_address jsonb,
  fulfillment_status text not null default 'unfulfilled'
    check (fulfillment_status in ('unfulfilled', 'shipped')),
  carrier text,
  tracking_number text,
  shipped_at timestamptz,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint order_total_adds_up check (total_satang = subtotal_satang - discount_satang)
);
create index shop_orders_user_idx on public.shop_orders (user_id, created_at desc);
create index shop_orders_code_idx on public.shop_orders (discount_code_id) where discount_code_id is not null;
create trigger touch_shop_orders before update on public.shop_orders
  for each row execute function private.touch_updated_at();

create table public.shop_order_items (
  id bigint generated always as identity primary key,
  order_id uuid not null references public.shop_orders (id) on delete cascade,
  product_slug text not null,
  title text not null,
  unit_price_satang integer not null check (unit_price_satang >= 1000),
  quantity integer not null check (quantity between 1 and 10),
  unique (order_id, product_slug)
);

create table public.shop_order_events (
  id bigint generated always as identity primary key,
  order_id uuid not null references public.shop_orders (id) on delete cascade,
  kind text not null,
  actor text not null default 'system',
  created_at timestamptz not null default now()
);
create index shop_order_events_order_idx on public.shop_order_events (order_id, created_at);

alter table public.shop_products enable row level security;
alter table public.discount_codes enable row level security;
alter table public.shop_orders enable row level security;
alter table public.shop_order_items enable row level security;
alter table public.shop_order_events enable row level security;

create policy shop_products_select_active on public.shop_products
  for select to anon, authenticated using (active);
create policy shop_orders_select_own on public.shop_orders
  for select to authenticated using ((select auth.uid()) = user_id);
create policy shop_order_items_select_own on public.shop_order_items
  for select to authenticated
  using (exists (
    select 1 from public.shop_orders o
    where o.id = order_id and o.user_id = (select auth.uid())));
create policy shop_order_events_select_own on public.shop_order_events
  for select to authenticated
  using (exists (
    select 1 from public.shop_orders o
    where o.id = order_id and o.user_id = (select auth.uid())));
-- discount_codes has no policy and no grant: codes are only reached through functions.

revoke all on public.shop_products, public.discount_codes, public.shop_orders,
  public.shop_order_items, public.shop_order_events from anon, authenticated;
grant select on public.shop_products to anon, authenticated;
grant select on public.shop_orders, public.shop_order_items, public.shop_order_events to authenticated;

-- Product pictures: public to read, no policy for writing (service role only).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('shop-product-images', 'shop-product-images', true, 5242880,
        '{image/jpeg,image/png,image/webp,image/gif}')
on conflict (id) do nothing;
