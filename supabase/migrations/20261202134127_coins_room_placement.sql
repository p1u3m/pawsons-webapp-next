-- Members choose which of their items stand in the room. Only this one column is theirs to change.
alter table public.member_items add column placed boolean not null default true;

create policy member_items_update_own on public.member_items
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

grant update (placed) on public.member_items to authenticated;
