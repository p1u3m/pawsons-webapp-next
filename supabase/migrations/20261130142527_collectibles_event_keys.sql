-- The old key (nulls not distinct, content_id on delete set null) made deleting two posts
-- read on the same day collide. Key only what must be unique, and only while it is meaningful.
alter table public.collect_events
  drop constraint collect_events_user_id_kind_character_type_content_id_day_key;

create unique index collect_events_quiz_day_key
  on public.collect_events (user_id, character_type, day)
  where kind = 'quiz_result';

create unique index collect_events_read_day_key
  on public.collect_events (user_id, content_id, day)
  where kind = 'read' and content_id is not null;
