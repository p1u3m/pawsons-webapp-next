-- Run with MCP execute_sql. Passing = error message "TEST_OK" (everything rolled back).
do $$
begin
  -- every post says which language it is written in
  assert (select count(*) from public.contents where language is null) = 0, 'no post without a language';
  -- situations are written in Thai and in English; quotes only in English
  assert (select bool_and(language in ('th', 'en')) from public.contents where category = 'situation'),
    'situations are Thai or English';
  assert (select bool_and(language = 'en') from public.contents where category = 'quote'),
    'quotes are English';

  -- a new post is Thai unless it says otherwise
  insert into public.contents (id, category, character_type, title)
    values (2000000001, 'situation', 'INTJ', 'x');
  assert (select language from public.contents where id = 2000000001) = 'th', 'default is th';

  -- only the languages the site knows
  begin
    insert into public.contents (category, character_type, title, language)
      values ('situation', 'INTJ', 'x', 'jp');
    raise exception 'FAIL: unknown language accepted';
  exception when check_violation then null;
  end;

  -- visitors still cannot write it
  execute 'set local role anon';
  begin
    update public.contents set language = 'en';
    raise exception 'FAIL: anon changed a language';
  exception when insufficient_privilege then null;
  end;
  execute 'reset role';

  raise exception 'TEST_OK';
end $$;
