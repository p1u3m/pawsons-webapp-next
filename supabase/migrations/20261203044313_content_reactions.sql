-- Members like and bookmark posts. Everyone sees how many likes a post has; who liked it and
-- what anyone saved stay private to that member.

create table public.content_likes (
  user_id uuid not null references public.profiles (id) on delete cascade,
  content_id integer not null references public.contents (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, content_id)
);
create index content_likes_content_idx on public.content_likes (content_id);

create table public.content_bookmarks (
  user_id uuid not null references public.profiles (id) on delete cascade,
  content_id integer not null references public.contents (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, content_id)
);
create index content_bookmarks_content_idx on public.content_bookmarks (content_id);
create index content_bookmarks_user_created_idx on public.content_bookmarks (user_id, created_at desc);

-- The public number. Only the trigger below changes it: no grant lets a member or admin write it.
alter table public.contents
  add column like_count integer not null default 0 check (like_count >= 0);

create function private.content_like_count()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    update public.contents set like_count = like_count + 1 where id = new.content_id;
  elsif tg_op = 'DELETE' then
    -- A post being deleted takes its likes with it; the row may already be gone.
    update public.contents set like_count = greatest(like_count - 1, 0) where id = old.content_id;
  end if;
  return null;
end;
$$;
revoke all on function private.content_like_count() from public, anon, authenticated;

create trigger content_likes_count
  after insert or delete on public.content_likes
  for each row execute function private.content_like_count();

alter table public.content_likes enable row level security;
alter table public.content_bookmarks enable row level security;

create policy content_likes_select_own on public.content_likes
  for select to authenticated using ((select auth.uid()) = user_id);
create policy content_likes_insert_own on public.content_likes
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy content_likes_delete_own on public.content_likes
  for delete to authenticated using ((select auth.uid()) = user_id);

create policy content_bookmarks_select_own on public.content_bookmarks
  for select to authenticated using ((select auth.uid()) = user_id);
create policy content_bookmarks_insert_own on public.content_bookmarks
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy content_bookmarks_delete_own on public.content_bookmarks
  for delete to authenticated using ((select auth.uid()) = user_id);

revoke all on public.content_likes, public.content_bookmarks from anon, authenticated;
grant select, delete on public.content_likes, public.content_bookmarks to authenticated;
grant insert (user_id, content_id) on public.content_likes, public.content_bookmarks to authenticated;
