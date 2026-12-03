-- Run with MCP execute_sql. Passing = error message "TEST_OK".
do $$
declare
  a uuid := gen_random_uuid();
  b uuid := gen_random_uuid();
  post int;
  n int;
begin
  insert into auth.users (id, aud, role, email, raw_user_meta_data) values
    (a, 'authenticated', 'authenticated', 'like-a@example.test', '{}'),
    (b, 'authenticated', 'authenticated', 'like-b@example.test', '{}');
  insert into public.contents (category, character_type, title)
    values ('situation', 'INFP', 'reaction test') returning id into post;
  assert (select like_count from public.contents where id = post) = 0, 'starts at zero';

  -- a visitor sees the count but cannot like or save
  execute 'set local role anon';
  perform like_count from public.contents where id = post;
  begin
    insert into public.content_likes (user_id, content_id) values (a, post);
    raise exception 'FAIL: anon liked';
  exception when insufficient_privilege then null;
  end;
  begin
    perform 1 from public.content_bookmarks;
    raise exception 'FAIL: anon read bookmarks';
  exception when insufficient_privilege then null;
  end;
  execute 'reset role';

  -- member a likes and saves; the count goes up once
  perform set_config('request.jwt.claims', json_build_object('sub', a)::text, true);
  execute 'set local role authenticated';
  insert into public.content_likes (user_id, content_id) values (a, post);
  insert into public.content_bookmarks (user_id, content_id) values (a, post);
  begin
    insert into public.content_likes (user_id, content_id) values (a, post);
    raise exception 'FAIL: liked twice';
  exception when unique_violation then null;
  end;
  -- not in someone else's name
  begin
    insert into public.content_likes (user_id, content_id) values (b, post);
    raise exception 'FAIL: liked for another member';
  exception when insufficient_privilege then null;
  end;
  -- nor by writing the number
  begin
    update public.contents set like_count = 999 where id = post;
    raise exception 'FAIL: member wrote like_count';
  exception when insufficient_privilege then null;
  end;
  execute 'reset role';
  assert (select like_count from public.contents where id = post) = 1, 'one like';

  -- member b likes too, and cannot see or remove a's rows
  perform set_config('request.jwt.claims', json_build_object('sub', b)::text, true);
  execute 'set local role authenticated';
  insert into public.content_likes (user_id, content_id) values (b, post);
  select count(*) into n from public.content_likes where content_id = post;
  assert n = 1, 'b sees only its own like';
  select count(*) into n from public.content_bookmarks;
  assert n = 0, 'b sees none of a''s bookmarks';
  delete from public.content_likes where user_id = a;
  delete from public.content_bookmarks where user_id = a;
  execute 'reset role';
  assert (select like_count from public.contents where id = post) = 2, 'two likes, a''s still there';
  assert (select count(*) from public.content_bookmarks where user_id = a) = 1, 'a''s bookmark kept';

  -- a takes the like back: the count goes down
  perform set_config('request.jwt.claims', json_build_object('sub', a)::text, true);
  execute 'set local role authenticated';
  delete from public.content_likes where content_id = post;
  delete from public.content_bookmarks where content_id = post;
  execute 'reset role';
  assert (select like_count from public.contents where id = post) = 1, 'back to one';
  assert (select count(*) from public.content_bookmarks where user_id = a) = 0, 'bookmark removed';

  -- deleting the post takes its likes with it
  delete from public.contents where id = post;
  assert (select count(*) from public.content_likes where content_id = post) = 0, 'likes cascade';

  raise exception 'TEST_OK';
end $$;
