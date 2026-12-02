-- Manual payment reconciliation. No automatic charge; only trusted owner can write payment records.
create table public.castle_payment_records (
 quote_id uuid primary key references public.castle_quote_acceptances(quote_id) on delete restrict,
 status text not null check(status in ('pending','paid','refunded','cancelled')),
 checkout_url text check(checkout_url is null or (char_length(checkout_url)<=1000 and checkout_url ~ '^https://(www[.])?(mercadopago[.]com[.]br|mpago[.]la)/[A-Za-z0-9/_?&=.%+-]+$')),
 updated_at timestamptz not null default now()
);
alter table public.castle_payment_records enable row level security;
revoke all on public.castle_payment_records from public,anon,authenticated;
grant select on public.castle_payment_records to authenticated;
create policy castle_payment_read on public.castle_payment_records for select to authenticated using (exists(select 1 from public.castle_quote_acceptances a where a.quote_id=castle_payment_records.quote_id and a.user_id=(select auth.uid())));
create table public.castle_cancellation_requests(
 quote_id uuid primary key references public.castle_quote_acceptances(quote_id) on delete restrict,
 user_id uuid not null references auth.users(id) on delete restrict,
 reason text not null check(char_length(btrim(reason)) between 1 and 1000),
 created_at timestamptz not null default now(),
 status text not null default 'requested' check(status in ('requested','reviewed','resolved'))
);
alter table public.castle_cancellation_requests enable row level security;
revoke all on public.castle_cancellation_requests from public,anon,authenticated;
grant select on public.castle_cancellation_requests to authenticated;
grant insert(quote_id,user_id,reason) on public.castle_cancellation_requests to authenticated;
create policy castle_cancel_read on public.castle_cancellation_requests for select to authenticated using(user_id=(select auth.uid()));
create policy castle_cancel_insert on public.castle_cancellation_requests for insert to authenticated with check(user_id=(select auth.uid()) and coalesce((select auth.jwt()->>'is_anonymous'),'false')='false' and exists(select 1 from public.castle_quote_acceptances a where a.quote_id=castle_cancellation_requests.quote_id and a.user_id=(select auth.uid())));
alter table castle_internal.inbox drop constraint inbox_kind_check;
alter table castle_internal.inbox add constraint inbox_kind_check check(kind in ('project_received','quote_accepted','cancellation_requested'));
create or replace function castle_internal.enqueue_event() returns trigger language plpgsql security definer set search_path='' as $$ begin
 if TG_TABLE_NAME='castle_projects' then insert into castle_internal.inbox(kind,subject_id) values('project_received',new.id);
 elsif TG_TABLE_NAME='castle_quote_acceptances' then insert into castle_internal.inbox(kind,subject_id) values('quote_accepted',new.quote_id);
 elsif TG_TABLE_NAME='castle_cancellation_requests' then insert into castle_internal.inbox(kind,subject_id) values('cancellation_requested',new.quote_id);
 end if; return new;
end $$;
revoke execute on function castle_internal.enqueue_event() from public,anon,authenticated;
create trigger castle_cancel_inbox after insert on public.castle_cancellation_requests for each row execute function castle_internal.enqueue_event();
