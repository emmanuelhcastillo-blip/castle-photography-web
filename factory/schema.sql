-- Isolated namespace through table prefixes. Do not apply to a project before inspection.
begin;
create table public.factory_requests (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 service text not null check(service in ('web','video','design','photo')),
 brief text not null check(char_length(btrim(brief)) between 1 and 1200),
 status text not null default 'recebida' check(status in ('recebida','em análise','concluída')),
 created_at timestamptz not null default now()
);
create index factory_requests_user_created on public.factory_requests(user_id,created_at desc);
alter table public.factory_requests enable row level security;
revoke all on public.factory_requests from public,anon,authenticated;
grant select on public.factory_requests to authenticated;
grant insert(user_id,service,brief) on public.factory_requests to authenticated;
create policy factory_request_read on public.factory_requests for select to authenticated using ((select auth.uid())=user_id);
create policy factory_request_create on public.factory_requests for insert to authenticated with check ((select auth.uid())=user_id);
commit;
