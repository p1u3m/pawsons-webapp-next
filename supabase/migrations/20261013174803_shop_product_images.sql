-- Extra pictures of a product, besides shop_products.image_path (the main one).
-- Written only by the service role (the scripts); anyone can read the pictures of a product on sale.
create table public.shop_product_images (
  id bigint generated always as identity primary key,
  product_slug text not null references public.shop_products (slug) on delete cascade on update cascade,
  path text not null check (char_length(path) between 3 and 200),
  sort_order smallint not null check (sort_order between 1 and 5),
  created_at timestamptz not null default now(),
  unique (product_slug, sort_order)
);

alter table public.shop_product_images enable row level security;

create policy shop_product_images_select_on_sale on public.shop_product_images
  for select to anon, authenticated
  using (exists (
    select 1 from public.shop_products p
    where p.slug = product_slug and p.active));

revoke all on public.shop_product_images from anon, authenticated;
grant select on public.shop_product_images to anon, authenticated;
