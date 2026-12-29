-- R18: Unlimited simulated credits for individually authorized test accounts.
-- STAGING ONLY. Apply after R17. Feature and accounts are OFF by default.
begin;
alter table public.cluff_hub_settings
 add column if not exists unlimited_test_enabled boolean not null default false;

create table if not exists public.cluff_hub_test_allowances (
 profile_id uuid primary key references public.profiles(id) on delete cascade,
 enabled boolean not null default false,
 configured_at timestamptz not null default now()
);
alter table public.cluff_hub_test_allowances enable row level security;
revoke all on table public.cluff_hub_test_allowances from public,anon,authenticated;
-- No public policy or client write API. Configuration must be made by a DB administrator.

create or replace function public.cluff_hub_unlimited_test(p_uid uuid)
returns boolean language sql stable security definer set search_path='' as $$
 select coalesce((select beta_enabled and unlimited_test_enabled
                   from public.cluff_hub_settings where id=true),false)
    and exists(select 1 from public.cluff_hub_test_allowances where profile_id=p_uid and enabled)
$$;
revoke all on function public.cluff_hub_unlimited_test(uuid) from public,anon,authenticated;

-- The browser may see only its own flag. It never decides eligibility.
create or replace function public.cluff_hub_wallet_info()
returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object('unlimited_test',
   auth.uid() is not null and public.cluff_hub_unlimited_test(auth.uid()))
$$;
revoke all on function public.cluff_hub_wallet_info() from public,anon,authenticated;
grant execute on function public.cluff_hub_wallet_info() to authenticated;

-- Keep ordinary balance and ledger exactly conserved.
-- An unlimited test purchase writes a matched allowance + debit pair, no stored
-- spendable credit is created. The normal debit also satisfies R16's existing
-- test-purchase audit check. Refunds cancel the matched allowance even if
-- unlimited mode has since been disabled.
create or replace function public.cluff_hub_move_credit(p_uid uuid,p_delta bigint,p_description text,p_source uuid)
returns void language plpgsql security definer set search_path='' as $$
begin
 insert into public.cluff_hub_wallets(profile_id) values(p_uid) on conflict do nothing;
 if p_delta<0 and p_description in ('promotion','agency_creation','agency_renewal')
    and public.cluff_hub_unlimited_test(p_uid) then
   insert into public.cluff_hub_ledger(profile_id,delta,description,source_id) values
     (p_uid,-p_delta,'test_allowance_grant',p_source),
     (p_uid,p_delta,p_description,p_source);
   return;
 end if;
 if p_delta>0 and p_description='agency_refund' and exists(
   select 1 from public.cluff_hub_ledger
   where profile_id=p_uid and source_id=p_source and description='test_allowance_grant'
     and delta=p_delta
 ) and exists(
   select 1 from public.cluff_hub_ledger
   where profile_id=p_uid and source_id=p_source and description='agency_creation'
     and delta=-p_delta
 ) then
   insert into public.cluff_hub_ledger(profile_id,delta,description,source_id) values
     (p_uid,p_delta,'agency_refund',p_source),
     (p_uid,-p_delta,'test_allowance_cancel',p_source);
   return;
 end if;
 update public.cluff_hub_wallets set balance=balance+p_delta
 where profile_id=p_uid and balance+p_delta>=0;
 if not found then raise exception 'INSUFFICIENT_CREDIT'; end if;
 insert into public.cluff_hub_ledger(profile_id,delta,description,source_id)
 values(p_uid,p_delta,p_description,p_source);
end $$;
revoke all on function public.cluff_hub_move_credit(uuid,bigint,text,uuid) from public,anon,authenticated;
commit;
notify pgrst,'reload schema';
