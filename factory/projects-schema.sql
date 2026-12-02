-- Additive migration; leaves prior requests and lead intake untouched.
create table public.castle_projects (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 business text not null check(char_length(btrim(business)) between 1 and 120),
 services text[] not null check(cardinality(services) between 1 and 7 and array_position(services,null) is null and services <@ array['photo','web','capture','video','design','presenter','promotion']::text[]),
 objective text not null check(char_length(btrim(objective)) between 1 and 1500),
 cadence text not null check(cadence in ('once','monthly','both','unsure')),
 budget_band text not null check(budget_band in ('undecided','under500','500to1000','1000to2000','over2000')),
 preferred_plan text not null default 'none' check(preferred_plan in ('none','chave','circulo','coroa')),
 locale text not null check(locale in ('pt','es')),
 status text not null default 'recebida' check(status in ('recebida','em análise','proposta enviada','em produção','concluída','cancelada')),
 created_at timestamptz not null default now()
);
create index castle_projects_owner_created on public.castle_projects(user_id,created_at desc);
alter table public.castle_projects enable row level security;
revoke all on public.castle_projects from public,anon,authenticated;
grant select on public.castle_projects to authenticated;
grant insert(user_id,business,services,objective,cadence,budget_band,preferred_plan,locale) on public.castle_projects to authenticated;
create policy castle_projects_owner_read on public.castle_projects for select to authenticated using ((select auth.uid())=user_id and coalesce((select auth.jwt()->>'is_anonymous'),'false')='false');
create policy castle_projects_owner_insert on public.castle_projects for insert to authenticated with check ((select auth.uid())=user_id and coalesce((select auth.jwt()->>'is_anonymous'),'false')='false');
