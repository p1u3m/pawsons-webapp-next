-- Storage only deletes objects the caller can also select. Without this, removing a replaced
-- picture "succeeded" with nothing deleted. Visitors still read the pictures through the public
-- bucket URLs; this policy only lets admins see the object rows they manage.
create policy admin_images_select on storage.objects
  for select to authenticated
  using (bucket_id in ('content-images', 'shop-product-images') and (select private.is_admin()));
