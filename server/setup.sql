create table if not exists public.ekko_state (
 id integer primary key check(id=1), version bigint not null default 0,
 scene jsonb, code_hash text, owner_email text, banned text[] not null default '{}'
);
alter table public.ekko_state enable row level security;
revoke all on public.ekko_state from public,anon,authenticated;
grant select,update on public.ekko_state to service_role;
insert into public.ekko_state(id) values(1) on conflict do nothing;
create table if not exists public.ekko_signal(id integer primary key check(id=1), revision bigint not null default 0);
insert into public.ekko_signal(id) values(1) on conflict do nothing;
alter table public.ekko_signal enable row level security;
revoke all on public.ekko_signal from public,anon,authenticated;
grant select on public.ekko_signal to authenticated;
grant update,select on public.ekko_signal to service_role;
drop policy if exists revision_only on public.ekko_signal;
create policy revision_only on public.ekko_signal for select to authenticated using(true);
do $$ begin
 if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and tablename='ekko_signal') then
 alter publication supabase_realtime add table public.ekko_signal;
 end if;
end $$;
alter table public.ekko_state add column if not exists portraits jsonb not null default '{}'::jsonb;
