-- Castle commercial workflow: additive, no payment processing.
create table public.castle_quotes (
 id uuid primary key default gen_random_uuid(),
 project_id uuid not null references public.castle_projects(id) on delete cascade,
 scope text not null check(char_length(btrim(scope)) between 1 and 4000),
 price_cents integer not null check(price_cents between 1 and 100000000),
 valid_until timestamptz not null,
 created_at timestamptz not null default now()
);
create index castle_quotes_project_idx on public.castle_quotes(project_id);
alter table public.castle_quotes enable row level security;
revoke all on public.castle_quotes from public,anon,authenticated;
grant select on public.castle_quotes to authenticated;
create policy castle_quotes_owner_read on public.castle_quotes for select to authenticated using (exists(select 1 from public.castle_projects p where p.id=project_id and p.user_id=(select auth.uid())));
-- Quote terms are immutable. Issue another quote rather than editing a sent one.
create function public.castle_quote_immutable() returns trigger language plpgsql security invoker set search_path='' as $$ begin raise exception 'Issue a new quote instead'; end $$;
revoke execute on function public.castle_quote_immutable() from public,anon,authenticated;
create trigger castle_quote_immutable before update on public.castle_quotes for each row execute function public.castle_quote_immutable();
create table public.castle_quote_acceptances(
 quote_id uuid primary key references public.castle_quotes(id) on delete restrict,
 user_id uuid not null references auth.users(id) on delete restrict,
 accepted_at timestamptz not null default now()
);
alter table public.castle_quote_acceptances enable row level security;
revoke all on public.castle_quote_acceptances from public,anon,authenticated;
grant select on public.castle_quote_acceptances to authenticated;
grant insert(quote_id,user_id) on public.castle_quote_acceptances to authenticated;
create policy castle_accept_read on public.castle_quote_acceptances for select to authenticated using (user_id=(select auth.uid()));
create policy castle_accept_insert on public.castle_quote_acceptances for insert to authenticated with check (user_id=(select auth.uid()) and coalesce((select auth.jwt()->>'is_anonymous'),'false')='false' and exists(select 1 from public.castle_quotes q join public.castle_projects p on p.id=q.project_id where q.id=quote_id and p.user_id=(select auth.uid()) and q.valid_until>now()));
create schema if not exists castle_internal;
revoke all on schema castle_internal from public,anon,authenticated;
create table castle_internal.inbox(
 id bigint generated always as identity primary key,
 kind text not null check(kind in ('project_received','quote_accepted')),
 subject_id uuid not null,
 created_at timestamptz not null default now(),
 reviewed_at timestamptz
);
alter table castle_internal.inbox enable row level security;
revoke all on castle_internal.inbox from public,anon,authenticated;
create function castle_internal.enqueue_event() returns trigger language plpgsql security definer set search_path='' as $$ begin
 if TG_TABLE_NAME='castle_projects' then
 insert into castle_internal.inbox(kind,subject_id) values('project_received',new.id);
 elsif TG_TABLE_NAME='castle_quote_acceptances' then
 insert into castle_internal.inbox(kind,subject_id) values('quote_accepted',new.quote_id);
 end if; return new;
end $$;
revoke execute on function castle_internal.enqueue_event() from public,anon,authenticated;
create trigger castle_project_inbox after insert on public.castle_projects for each row execute function castle_internal.enqueue_event();
create trigger castle_accept_inbox after insert on public.castle_quote_acceptances for each row execute function castle_internal.enqueue_event();
