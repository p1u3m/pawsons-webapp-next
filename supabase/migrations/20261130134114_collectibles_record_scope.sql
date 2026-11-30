-- collect_record never awards signup items (collect_sync does); counted rules need a rule_value.
alter table public.collectibles
  add constraint collectibles_rule_value_check
  check (rule not in ('read_count', 'visit_days') or rule_value is not null);

drop function private.collect_award(uuid);

create function private.collect_award(uid uuid, include_signup boolean default true)
returns setof text
language sql
volatile
security definer
set search_path = ''
as $$
  insert into public.member_collectibles (user_id, collectible_id)
  select uid, p.collectible_id
  from private.collect_progress(uid) p
  join public.collectibles k on k.id = p.collectible_id
  where p.eligible and (include_signup or k.rule <> 'signup')
  on conflict do nothing
  returning collectible_id;
$$;

revoke all on function private.collect_award(uuid, boolean) from public, anon, authenticated;

create or replace function public.collect_record(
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
    where k.id in (select private.collect_award(uid, false))
    order by k.id;
end;
$$;

create or replace function public.collect_sync()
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
  perform private.collect_award(uid, true);
  return query
    select p.collectible_id, p.current, p.target, m.earned_at
    from private.collect_progress(uid) p
    left join public.member_collectibles m
      on m.collectible_id = p.collectible_id and m.user_id = uid
    order by p.collectible_id;
end;
$$;
