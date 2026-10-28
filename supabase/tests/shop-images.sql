-- Run with MCP execute_sql. Passing = error message "TEST_OK" (everything rolled back).
do $$
declare
  n int;
begin
  insert into public.shop_products (slug, title, kind, price_satang, stock_qty, active) values
    ('zz-img', 'Img', 'sticker', 5000, 5, true),
    ('zz-img-off', 'Off', 'sticker', 5000, 5, false);
  insert into public.shop_product_images (product_slug, path, sort_order) values
    ('zz-img', 'zz-img/extra-1-1.jpg', 1),
    ('zz-img', 'zz-img/extra-2-1.jpg', 2),
    ('zz-img-off', 'zz-img-off/extra-1-1.jpg', 1);

  -- anyone can read the pictures of a product on sale, nobody can read a hidden product's pictures
  execute 'set local role anon';
  select count(*) into n from public.shop_product_images where product_slug = 'zz-img';
  assert n = 2, 'anon reads the pictures of an active product, saw ' || n;
  select count(*) into n from public.shop_product_images where product_slug = 'zz-img-off';
  assert n = 0, 'anon cannot read the pictures of a hidden product, saw ' || n;
  begin
    insert into public.shop_product_images (product_slug, path, sort_order) values ('zz-img', 'x/y.jpg', 3);
    raise exception 'FAIL: anon inserted a picture';
  exception when insufficient_privilege then null; end;
  execute 'reset role';

  execute 'set local role authenticated';
  select count(*) into n from public.shop_product_images where product_slug = 'zz-img';
  assert n = 2, 'a member reads the pictures too';
  -- writes are granted for admins (RLS); a member's update and delete touch no rows
  update public.shop_product_images set path = 'hacked' where product_slug = 'zz-img';
  delete from public.shop_product_images where product_slug = 'zz-img';
  execute 'reset role';
  assert (select count(*) from public.shop_product_images where product_slug = 'zz-img' and path <> 'hacked') = 2,
    'a member cannot change or delete pictures';

  -- positions run 1 to 5 and cannot repeat for one product
  begin
    insert into public.shop_product_images (product_slug, path, sort_order) values ('zz-img', 'a.jpg', 6);
    raise exception 'FAIL: position 6 was accepted';
  exception when check_violation then null; end;
  begin
    insert into public.shop_product_images (product_slug, path, sort_order) values ('zz-img', 'a.jpg', 0);
    raise exception 'FAIL: position 0 was accepted';
  exception when check_violation then null; end;
  begin
    insert into public.shop_product_images (product_slug, path, sort_order) values ('zz-img', 'dup.jpg', 1);
    raise exception 'FAIL: a repeated position was accepted';
  exception when unique_violation then null; end;

  -- removing a product removes its pictures
  delete from public.shop_products where slug = 'zz-img';
  select count(*) into n from public.shop_product_images where product_slug = 'zz-img';
  assert n = 0, 'pictures go with the product';

  raise exception 'TEST_OK';
end $$;
