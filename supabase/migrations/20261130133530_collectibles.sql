-- Members-only collectibles: 16 characters x 12 slots, earned by quiz results and reading posts.

create table public.collectibles (
  id text primary key,
  character_type text not null check (character_type ~ '^[EI][SN][TF][JP]$'),
  slot smallint not null check (slot between 1 and 12),
  name text,
  description text,
  icon text not null,
  image_url text,
  rule text not null check (rule in
    ('quiz_result', 'read_count', 'read_quote', 'read_all', 'visit_days', 'signup', 'coming_soon')),
  rule_value int,
  unique (character_type, slot)
);

create table public.collect_events (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  kind text not null check (kind in ('quiz_result', 'read')),
  character_type text not null check (character_type ~ '^[EI][SN][TF][JP]$'),
  content_id int references public.contents (id) on delete set null,
  day date not null,
  created_at timestamptz not null default now(),
  unique nulls not distinct (user_id, kind, character_type, content_id, day)
);
create index collect_events_user_type_idx on public.collect_events (user_id, character_type);
create index collect_events_content_idx on public.collect_events (content_id);

create table public.member_collectibles (
  user_id uuid not null references public.profiles (id) on delete cascade,
  collectible_id text not null references public.collectibles (id) on update cascade on delete cascade,
  earned_at timestamptz not null default now(),
  primary key (user_id, collectible_id)
);
create index member_collectibles_collectible_idx on public.member_collectibles (collectible_id);

alter table public.collectibles enable row level security;
alter table public.collect_events enable row level security;
alter table public.member_collectibles enable row level security;

create policy collectibles_select on public.collectibles
  for select to anon, authenticated using (true);
create policy collectibles_admin_update on public.collectibles
  for update to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy collect_events_select_own on public.collect_events
  for select to authenticated
  using ((select auth.uid()) = user_id or (select private.is_admin()));
create policy member_collectibles_select_own on public.member_collectibles
  for select to authenticated
  using ((select auth.uid()) = user_id or (select private.is_admin()));

revoke all on public.collectibles, public.collect_events, public.member_collectibles
  from anon, authenticated;
grant select on public.collectibles to anon, authenticated;
grant update (name, description, icon, image_url, rule, rule_value) on public.collectibles to authenticated;
grant select on public.collect_events, public.member_collectibles to authenticated;

-- Seed: 16 types x 12 slots.
insert into public.collectibles (id, character_type, slot, icon, rule, rule_value)
select lower(t.type) || '-' || lpad(s.slot::text, 2, '0'), t.type, s.slot, s.icon, s.rule, s.rule_value
from (
  select a || b || c || d as type
  from unnest(array['E', 'I']) a, unnest(array['S', 'N']) b,
       unnest(array['T', 'F']) c, unnest(array['J', 'P']) d
) t
cross join (values
  (1, 'quiz_result', null::int, 'sparkle'),
  (2, 'read_count', 1, 'book-open'),
  (3, 'read_count', 3, 'books'),
  (4, 'read_count', 5, 'book-bookmark'),
  (5, 'read_all', null, 'trophy'),
  (6, 'read_quote', null, 'quotes'),
  (7, 'visit_days', 3, 'calendar-check'),
  (8, 'visit_days', 7, 'calendar-star'),
  (9, 'signup', null, 'gift'),
  (10, 'coming_soon', null, 'star'),
  (11, 'coming_soon', null, 'heart'),
  (12, 'coming_soon', null, 'flower')
) as s (slot, rule, rule_value, icon);

-- Progress per collectible for one member. Reads always join contents: the post decides the type.
create function private.collect_progress(uid uuid)
returns table (collectible_id text, current int, target int, eligible boolean)
language sql
stable
security definer
set search_path = ''
as $$
  with r as (
    select e.content_id, e.day, c.character_type, c.language, c.category
    from public.collect_events e
    join public.contents c on c.id = e.content_id
    where e.user_id = uid and e.kind = 'read'
  ),
  rc as (
    select character_type,
           count(distinct content_id)::int as reads,
           bool_or(category = 'quote') as has_quote,
           count(distinct day)::int as days
    from r group by character_type
  ),
  qz as (
    select distinct character_type
    from public.collect_events
    where user_id = uid and kind = 'quiz_result'
  ),
  ra as (
    select p.character_type, p.language, p.total, coalesce(x.got, 0) as got
    from (
      select character_type, language, count(*)::int as total
      from public.contents group by character_type, language
    ) p
    left join (
      select character_type, language, count(distinct content_id)::int as got
      from r group by character_type, language
    ) x using (character_type, language)
  ),
  best as (
    select distinct on (character_type) character_type, got, total
    from ra
    order by character_type, (got::numeric / total) desc, total desc
  ),
  calc as (
    select k.id,
      case k.rule
        when 'quiz_result' then case when qz.character_type is not null then 1 else 0 end
        when 'read_count' then least(coalesce(rc.reads, 0), k.rule_value)
        when 'read_quote' then case when coalesce(rc.has_quote, false) then 1 else 0 end
        when 'read_all' then coalesce(best.got, 0)
        when 'visit_days' then least(coalesce(rc.days, 0), k.rule_value)
        when 'signup' then 1
        else 0
      end as cur,
      case k.rule
        when 'quiz_result' then 1
        when 'read_count' then k.rule_value
        when 'read_quote' then 1
        when 'read_all' then coalesce(best.total, 0)
        when 'visit_days' then k.rule_value
        when 'signup' then 1
        else 0
      end as tgt,
      k.rule
    from public.collectibles k
    left join rc on rc.character_type = k.character_type
    left join qz on qz.character_type = k.character_type
    left join best on best.character_type = k.character_type
  )
  select calc.id, calc.cur, calc.tgt,
         (calc.rule <> 'coming_soon' and calc.tgt > 0 and calc.cur >= calc.tgt)
  from calc;
$$;

create function private.collect_award(uid uuid)
returns setof text
language sql
volatile
security definer
set search_path = ''
as $$
  insert into public.member_collectibles (user_id, collectible_id)
  select uid, p.collectible_id from private.collect_progress(uid) p where p.eligible
  on conflict do nothing
  returning collectible_id;
$$;

revoke all on function private.collect_progress(uuid), private.collect_award(uuid)
  from public, anon, authenticated;

create function public.collect_record(
  kind text,
  character_type text default null,
  content_id int default null
)
returns setof public.collectibles
language plpgsql
volatile
security definer
set search_path = ''
as $$
#variable_conflict use_variable
declare
  uid uuid := (select auth.uid());
  t text;
begin
  if uid is null then
    raise exception 'sign in first' using errcode = '42501';
  end if;
  if kind is null or kind not in ('quiz_result', 'read') then
    raise exception 'unknown kind' using errcode = '22023';
  end if;
  if kind = 'quiz_result' then
    if character_type is null or character_type !~ '^[EI][SN][TF][JP]$' then
      raise exception 'bad character type' using errcode = '22023';
    end if;
    t := character_type;
  else
    select c.character_type into t from public.contents c where c.id = content_id;
    if not found then
      raise exception 'unknown post' using errcode = '22023';
    end if;
  end if;

  insert into public.collect_events (user_id, kind, character_type, content_id, day)
  values (
    uid, kind, t,
    case when kind = 'read' then content_id end,
    (now() at time zone 'Asia/Bangkok')::date
  )
  on conflict do nothing;

  return query
    select k.* from public.collectibles k
    where k.id in (select private.collect_award(uid))
    order by k.id;
end;
$$;

create function public.collect_sync()
returns table (collectible_id text, current int, target int, earned_at timestamptz)
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  uid uuid := (select auth.uid());
begin
  if uid is null then
    raise exception 'sign in first' using errcode = '42501';
  end if;
  perform private.collect_award(uid);
  return query
    select p.collectible_id, p.current, p.target, m.earned_at
    from private.collect_progress(uid) p
    left join public.member_collectibles m
      on m.collectible_id = p.collectible_id and m.user_id = uid
    order by p.collectible_id;
end;
$$;

revoke all on function public.collect_record(text, text, int), public.collect_sync()
  from public, anon, authenticated;
grant execute on function public.collect_record(text, text, int), public.collect_sync() to authenticated;
