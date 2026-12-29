-- R17: simulated-credit wallet purchases. Apply after R16, on staging first.
begin;
create table if not exists public.cluff_hub_wallet_orders (
  profile_id uuid not null references public.profiles(id) on delete cascade,
  request_id uuid not null,
  payload jsonb not null,
  receipt jsonb,
  created_at timestamptz not null default now(),
  primary key (profile_id, request_id)
);
alter table public.cluff_hub_wallet_orders enable row level security;
revoke all on table public.cluff_hub_wallet_orders from public, anon, authenticated;

-- One transaction for request registration, validated debit, entitlement and receipt.
-- Replaying the same request cannot charge again (including renewal).
create or replace function public.cluff_hub_wallet_purchase(
  p_kind text, p_plan text, p_cost bigint, p_agency uuid,
  p_name text, p_bio text, p_request uuid
) returns jsonb language plpgsql security definer set search_path='' as $$
declare
  uid uuid := public.cluff_hub_require_member();
  args jsonb;
  ord public.cluff_hub_wallet_orders%rowtype;
  result_id uuid;
  result_status text;
  remaining bigint;
  result jsonb;
begin
  if p_request is null or p_cost is null or p_cost <= 0 or
     p_kind is null or p_kind not in ('promotion','agency_create','agency_renew') then
    raise exception 'INVALID_ORDER';
  end if;
  args := jsonb_build_object('kind',p_kind,'plan',p_plan,'cost',p_cost,
    'agency',p_agency,'name',p_name,'bio',p_bio);
  insert into public.cluff_hub_wallet_orders(profile_id,request_id,payload)
    values(uid,p_request,args) on conflict (profile_id,request_id) do nothing;
  select * into strict ord from public.cluff_hub_wallet_orders
    where profile_id=uid and request_id=p_request for update;
  if ord.payload is distinct from args then raise exception 'ORDER_MISMATCH'; end if;
  if ord.receipt is not null then return ord.receipt; end if;
  if p_kind='promotion' then
    result_id := public.cluff_hub_buy_promotion(p_plan,p_cost);
    result_status := 'active';
  elsif p_kind='agency_create' then
    result_id := public.cluff_hub_create_agency(p_plan,p_cost,p_name,p_bio);
    result_status := 'pending';
  else
    perform public.cluff_hub_agency_renew(p_agency,p_cost);
    result_id := p_agency;
    result_status := 'active';
  end if;
  select balance into strict remaining from public.cluff_hub_wallets where profile_id=uid;
  result := jsonb_build_object('id',result_id,'status',result_status,'cost',p_cost,'balance',remaining);
  update public.cluff_hub_wallet_orders set receipt=result
    where profile_id=uid and request_id=p_request;
  return result;
end $$;

-- Prevent old client entry points from bypassing the request guard.
-- The definer wrapper retains access to these internal functions.
revoke execute on function public.cluff_hub_buy_promotion(text,bigint),
  public.cluff_hub_create_agency(text,bigint,text,text),
  public.cluff_hub_agency_renew(uuid,bigint) from public,anon,authenticated;
revoke all on function public.cluff_hub_wallet_purchase(text,text,bigint,uuid,text,text,uuid)
  from public,anon,authenticated;
grant execute on function public.cluff_hub_wallet_purchase(text,text,bigint,uuid,text,text,uuid) to authenticated;
commit;
notify pgrst,'reload schema';
