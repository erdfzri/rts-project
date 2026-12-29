-- Work calendar for the admin page; replaces the contact form messages.
-- Run once, after setup.sql: SQL Editor > paste this whole file > Run.

begin;

create table public.jobs (
  id bigint generated always as identity primary key,
  title text not null check (char_length(title) between 1 and 200),
  -- Free text: not every client is shown on the site.
  client text not null check (char_length(client) between 1 and 200),
  service text not null default '' check (char_length(service) <= 100),
  status text not null default 'planned' check (status in ('planned', 'in_progress', 'done', 'cancelled')),
  start_date date not null,
  end_date date not null,
  notes text not null default '' check (char_length(notes) <= 5000),
  check (end_date >= start_date)
);
create index jobs_dates_idx on public.jobs (start_date, end_date);

-- Only admins can see or change the work calendar.
alter table public.jobs enable row level security;
revoke all on public.jobs from anon, authenticated;
grant select, insert, update, delete on public.jobs to authenticated;
create policy "Admins manage jobs" on public.jobs
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- The contact form no longer stores messages. The old table is removed only
-- when it is empty, so no message is lost.
revoke insert on public.messages from anon, authenticated;
revoke insert (name, service, message) on public.messages from anon, authenticated;
do $$
begin
  if not exists (select 1 from public.messages) then
    drop table public.messages;
  end if;
end;
$$;

-- Makes the API see the new table right away.
notify pgrst, 'reload schema';

commit;
