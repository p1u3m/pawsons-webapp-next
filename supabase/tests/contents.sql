-- Run with MCP execute_sql. Passing = error message "TEST_OK".
do $$
declare
  a uuid := gen_random_uuid();
  n int;
begin
  insert into auth.users (id, aud, role, email, raw_user_meta_data)
    values (a, 'authenticated', 'authenticated', 'c@example.test', '{}');

  -- the two built-in categories exist
  assert (select count(*) from public.content_categories where slug in ('situation','quote')) = 2,
    'built-in categories';

  -- anonymous visitors can read both tables
  execute 'set local role anon';
  perform 1 from public.contents limit 1;
  perform 1 from public.content_categories limit 1;

  -- ...but cannot write
  begin
    insert into public.contents (category, character_type, title) values ('situation', 'INTJ', 'x');
    raise exception 'FAIL: anon inserted a post';
  exception when insufficient_privilege then null;
  end;
  execute 'reset role';

  -- a signed-in member cannot write either
  perform set_config('request.jwt.claims', json_build_object('sub', a)::text, true);
  execute 'set local role authenticated';
  begin
    insert into public.contents (category, character_type, title) values ('situation', 'INTJ', 'x');
    raise exception 'FAIL: member inserted a post';
  exception when insufficient_privilege then null;
  end;
  -- admins edit and delete posts through a column grant, so a member's update or delete is not
  -- refused outright: RLS lets it reach no row
  update public.contents set title = 'x';
  get diagnostics n = row_count;
  assert n = 0, 'member updated posts';
  delete from public.contents;
  get diagnostics n = row_count;
  assert n = 0, 'member deleted posts';
  begin
    delete from public.content_categories;
    raise exception 'FAIL: member deleted categories';
  exception when insufficient_privilege then null;
  end;
  execute 'reset role';

  -- the table refuses bad data even for the owner role
  begin
    insert into public.contents (category, character_type, title) values ('nope', 'INTJ', 'x');
    raise exception 'FAIL: unknown category accepted';
  exception when foreign_key_violation then null;
  end;
  begin
    insert into public.contents (category, character_type, title) values ('situation', 'XXXX', 'x');
    raise exception 'FAIL: bad character type accepted';
  exception when check_violation then null;
  end;

  -- the image bucket is public for reading and has size and type limits
  assert (select public from storage.buckets where id = 'content-images'), 'bucket is public';
  assert (select file_size_limit from storage.buckets where id = 'content-images') = 5242880, 'bucket size limit';

  raise exception 'TEST_OK';
end $$;
