-- English names for what the shop and the coin room sell. Empty English falls back to Thai in the app.
alter table public.shop_products
  add column title_en text check (title_en is null or char_length(title_en) <= 200),
  add column description_en text check (description_en is null or char_length(description_en) <= 4000);

-- The same column grants as the Thai fields: everyone reads; admins write (RLS decides who).
grant select (title_en, description_en) on public.shop_products to anon, authenticated;
grant insert (title_en, description_en), update (title_en, description_en)
  on public.shop_products to authenticated;

alter table public.coin_items
  add column name_en text,
  add column description_en text;

grant select (name_en, description_en) on public.coin_items to anon, authenticated;

update public.coin_items set name_en = v.name_en, description_en = v.description_en
from (values
  ('room-seedling', 'Seedling', 'A tiny sprout by the path that grows along with you'),
  ('room-blossom', 'Blossom', 'A pink flower by the lawn'),
  ('room-mushroom', 'Little mushroom', 'A red-spotted mushroom that pops up after the rain'),
  ('room-teddy', 'Teddy bear', 'A friend to sit with on the grass'),
  ('room-tree', 'Big tree', 'Shade for a rest in the afternoon'),
  ('room-sun', 'Sun', 'Warm light in the sky every day')
) as v (id, name_en, description_en)
where coin_items.id = v.id;
