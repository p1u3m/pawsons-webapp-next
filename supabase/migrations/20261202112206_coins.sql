-- Paw coins: members check in once a Bangkok day for 1 coin (+3 on every 7th day in a row)
-- and swap coins for items that decorate their character's room. The database decides everything:
-- the balance is the sum of the ledger, and only the functions below write to it.

create table public.coin_items (
  id text primary key,
  name text not null,
  description text,
  icon text not null,
  price int not null check (price > 0),
  sort smallint not null default 0,
  active boolean not null default true
);

create table public.coin_ledger (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  delta int not null check (delta <> 0),
  reason text not null check (reason in ('checkin', 'streak_bonus', 'buy')),
  day date not null,
  item_id text references public.coin_items (id) on delete set null,
  created_at timestamptz not null default now(),
  check ((reason = 'buy') = (delta < 0))
);
create index coin_ledger_user_idx on public.coin_ledger (user_id, day);
create index coin_ledger_item_idx on public.coin_ledger (item_id);
create unique index coin_ledger_checkin_day_key
  on public.coin_ledger (user_id, day) where reason = 'checkin';
create unique index coin_ledger_bonus_day_key
  on public.coin_ledger (user_id, day) where reason = 'streak_bonus';

create table public.member_items (
  user_id uuid not null references public.profiles (id) on delete cascade,
  item_id text not null references public.coin_items (id) on update cascade on delete cascade,
  bought_at timestamptz not null default now(),
  primary key (user_id, item_id)
);
create index member_items_item_idx on public.member_items (item_id);

alter table public.coin_items enable row level security;
alter table public.coin_ledger enable row level security;
alter table public.member_items enable row level security;

create policy coin_items_select on public.coin_items
  for select to anon, authenticated using (true);
create policy coin_ledger_select_own on public.coin_ledger
  for select to authenticated
  using ((select auth.uid()) = user_id or (select private.is_admin()));
create policy member_items_select_own on public.member_items
  for select to authenticated
  using ((select auth.uid()) = user_id or (select private.is_admin()));

revoke all on public.coin_items, public.coin_ledger, public.member_items from anon, authenticated;
grant select on public.coin_items to anon, authenticated;
grant select on public.coin_ledger, public.member_items to authenticated;

-- Seed: room decorations (icon = a Fluent Emoji name the site ships).
insert into public.coin_items (id, name, description, icon, price, sort) values
  ('room-seedling', 'ต้นกล้า', 'ต้นเล็ก ๆ ข้างทาง โตไปพร้อมกัน', 'seedling', 2, 1),
  ('room-blossom', 'ดอกไม้', 'ดอกไม้สีชมพูริมสนามหญ้า', 'blossom', 3, 2),
  ('room-mushroom', 'เห็ดน้อย', 'เห็ดจุดแดงขึ้นหลังฝนตก', 'mushroom', 5, 3),
  ('room-teddy', 'ตุ๊กตาหมี', 'เพื่อนนั่งเล่นบนหญ้า', 'teddy_bear', 7, 4),
  ('room-tree', 'ต้นไม้ใหญ่', 'ร่มเงาให้นั่งพักตอนบ่าย', 'deciduous_tree', 10, 5),
  ('room-sun', 'พระอาทิตย์', 'แสงอุ่น ๆ บนฟ้าทุกวัน', 'sun', 15, 6);

create function private.coin_today()
returns date
language sql
stable
set search_path = ''
as $$ select (now() at time zone 'Asia/Bangkok')::date $$;

create function private.coin_balance(uid uuid)
returns int
language sql
stable
security definer
set search_path = ''
as $$ select coalesce(sum(delta), 0)::int from public.coin_ledger where user_id = uid $$;

-- Days in a row up to today (or up to yesterday while today is still open).
create function private.coin_streak(uid uuid)
returns int
language sql
stable
security definer
set search_path = ''
as $$
  with d as (
    select day, day + (row_number() over (order by day desc))::int as run
    from public.coin_ledger
    where user_id = uid and reason = 'checkin' and day <= private.coin_today()
  ),
  anchor as (
    select case
      when exists (select 1 from d where day = private.coin_today()) then private.coin_today()
      else private.coin_today() - 1
    end as day
  )
  select count(*)::int from d, anchor where d.run = anchor.day + 1;
$$;

revoke all on function private.coin_today(), private.coin_balance(uuid), private.coin_streak(uuid)
  from public, anon, authenticated;

create function public.coin_status()
returns table (balance int, streak int, checked_today boolean, week date[])
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  uid uuid := (select auth.uid());
  today date := private.coin_today();
begin
  if uid is null then
    raise exception 'sign in first' using errcode = '42501';
  end if;
  return query select
    private.coin_balance(uid),
    private.coin_streak(uid),
    exists (select 1 from public.coin_ledger l
            where l.user_id = uid and l.reason = 'checkin' and l.day = today),
    coalesce((select array_agg(l.day order by l.day) from public.coin_ledger l
              where l.user_id = uid and l.reason = 'checkin' and l.day > today - 7), '{}');
end;
$$;

create function public.coin_checkin()
returns table (added int, bonus int, balance int, streak int)
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  uid uuid := (select auth.uid());
  today date := private.coin_today();
  got int := 0;
  extra int := 0;
  s int;
begin
  if uid is null then
    raise exception 'sign in first' using errcode = '42501';
  end if;
  insert into public.coin_ledger (user_id, delta, reason, day)
  values (uid, 1, 'checkin', today)
  on conflict do nothing;
  if found then
    got := 1;
  end if;
  s := private.coin_streak(uid);
  if got = 1 and s > 0 and s % 7 = 0 then
    insert into public.coin_ledger (user_id, delta, reason, day)
    values (uid, 3, 'streak_bonus', today)
    on conflict do nothing;
    if found then
      extra := 3;
    end if;
  end if;
  return query select got, extra, private.coin_balance(uid), s;
end;
$$;

create function public.coin_buy(item text)
returns table (balance int)
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  uid uuid := (select auth.uid());
  cost int;
begin
  if uid is null then
    raise exception 'sign in first' using errcode = '42501';
  end if;
  -- One purchase at a time per member, so two taps cannot spend the same coins.
  perform 1 from public.profiles where id = uid for update;
  select i.price into cost from public.coin_items i where i.id = item and i.active;
  if not found then
    raise exception 'unknown item' using errcode = '22023';
  end if;
  if exists (select 1 from public.member_items m where m.user_id = uid and m.item_id = item) then
    raise exception 'already owned' using errcode = '23505';
  end if;
  if private.coin_balance(uid) < cost then
    raise exception 'not enough coins' using errcode = 'P0001', hint = 'NOT_ENOUGH_COINS';
  end if;
  insert into public.coin_ledger (user_id, delta, reason, day, item_id)
  values (uid, -cost, 'buy', private.coin_today(), item);
  insert into public.member_items (user_id, item_id) values (uid, item);
  return query select private.coin_balance(uid);
end;
$$;

revoke all on function public.coin_status(), public.coin_checkin(), public.coin_buy(text)
  from public, anon, authenticated;
grant execute on function public.coin_status(), public.coin_checkin(), public.coin_buy(text)
  to authenticated;
