-- The language a post is written in, shown as a tag and used by the filter on /contents.
alter table public.contents
  add column language text not null default 'th' check (language in ('th', 'en'));

-- The posts moved from the old site: every quote so far is English, every situation Thai.
update public.contents set language = 'en' where category = 'quote';

create index contents_language_idx on public.contents (language);
