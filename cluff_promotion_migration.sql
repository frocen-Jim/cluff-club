-- CLUFF Promotion Center, phase 1. Run in Supabase SQL Editor as postgres.
-- This records purchase requests only. It does NOT receive payments.
begin;
alter table public.profiles add column if not exists boost_until timestamptz;
alter table public.profiles add column if not exists is_verified boolean not null default false;
alter table public.profiles add column if not exists promotion_tier text check (promotion_tier in ('boost','premium','elite'));

-- Do not allow members to grant any privileged badge or tier to themselves.
revoke insert, update on public.profiles from public, anon, authenticated;
revoke insert (boost_until,is_verified,promotion_tier), update (boost_until,is_verified,promotion_tier)
  on public.profiles from public, anon, authenticated;
grant insert (id,display_name,age,area,photo_url,cover_url,bio,interests,is_public),
      update (id,display_name,age,area,photo_url,cover_url,bio,interests,is_public)
  on public.profiles to authenticated;

-- The original view retains its existing column order and contact privacy.
create or replace view public.member_directory with (security_barrier = true) as
select p.id,p.display_name,p.age,p.area,p.photo_url,p.interests,
  case when c.share_contacts then c.line_id else null end as line_id,
  null::text as whatsapp,p.cover_url,p.bio,p.boost_until,p.is_verified,p.promotion_tier
from public.profiles p left join public.profile_contacts c on c.profile_id=p.id
where p.is_public=true;
grant select on public.member_directory to anon, authenticated;

create table if not exists public.cluff_promotion_plans (
  id text primary key,
  tier text not null check (tier in ('boost','premium','elite')),
  duration_days int not null check (duration_days between 1 and 365),
  price numeric(10,2) not null check (price>0),
  currency text not null default 'USDT' check (currency='USDT'),
  enabled boolean not null default true
);
insert into public.cluff_promotion_plans(id,tier,duration_days,price) values
 ('boost-1','boost',1,3),('boost-7','boost',7,8),
 ('premium-7','premium',7,15),('premium-14','premium',14,28),('premium-28','premium',28,50),
 ('elite-7','elite',7,30),('elite-14','elite',14,55),('elite-28','elite',28,100)
on conflict (id) do nothing;
alter table public.cluff_promotion_plans enable row level security;
revoke all on public.cluff_promotion_plans from public,anon,authenticated;
grant select on public.cluff_promotion_plans to anon,authenticated;
drop policy if exists "Read available plans" on public.cluff_promotion_plans;
create policy "Read available plans" on public.cluff_promotion_plans for select to anon,authenticated using (enabled);

create table if not exists public.cluff_promotion_requests (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  plan_id text not null references public.cluff_promotion_plans(id),
  tier text not null check (tier in ('boost','premium','elite')),
  duration_days int not null check (duration_days>0),
  price numeric(10,2) not null check (price>0),
  currency text not null check (currency='USDT'),
  status text not null default 'pending' check(status in ('pending','approved','declined','cancelled')),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  starts_at timestamptz,
  ends_at timestamptz
);
create unique index if not exists cluff_one_pending_promotion on public.cluff_promotion_requests(profile_id) where status='pending';
create index if not exists cluff_promotion_history on public.cluff_promotion_requests(profile_id,created_at desc);
alter table public.cluff_promotion_requests enable row level security;
revoke all on public.cluff_promotion_requests from public,anon,authenticated;
grant select on public.cluff_promotion_requests to authenticated;
drop policy if exists "Read own promotion requests" on public.cluff_promotion_requests;
create policy "Read own promotion requests" on public.cluff_promotion_requests for select to authenticated using (profile_id=(select auth.uid()));

-- Price, owner, duration and initial status come from the server, never the browser.
create or replace function public.cluff_request_promotion(p_plan_id text,p_expected_price numeric,p_expected_days int)
returns uuid language plpgsql security definer set search_path='' as $$
declare
  uid uuid := auth.uid();
  plan public.cluff_promotion_plans%rowtype;
  request_id uuid;
  active_until timestamptz;
  published boolean;
begin
  if uid is null then raise exception 'SIGN_IN_REQUIRED'; end if;
  select p.is_public,p.boost_until into published,active_until from public.profiles p where p.id=uid for update;
  if not found or published is not true then raise exception 'PUBLIC_PROFILE_REQUIRED'; end if;
  if active_until>now() then raise exception 'PROMOTION_ALREADY_ACTIVE'; end if;
  select * into plan from public.cluff_promotion_plans where id=p_plan_id and enabled;
  if not found or plan.price is distinct from p_expected_price or plan.duration_days is distinct from p_expected_days then raise exception 'PLAN_NOT_AVAILABLE'; end if;
  if exists(select 1 from public.cluff_promotion_requests where profile_id=uid and status='pending') then
    raise exception 'REQUEST_ALREADY_PENDING';
  end if;
  insert into public.cluff_promotion_requests(profile_id,plan_id,tier,duration_days,price,currency)
  values(uid,plan.id,plan.tier,plan.duration_days,plan.price,plan.currency) returning id into request_id;
  return request_id;
end;
$$;
revoke all on function public.cluff_request_promotion(text,numeric,int) from public,anon,authenticated;
grant execute on function public.cluff_request_promotion(text,numeric,int) to authenticated;

create or replace function public.cluff_cancel_promotion(p_request_id uuid)
returns void language plpgsql security definer set search_path='' as $$
begin
  if auth.uid() is null then raise exception 'SIGN_IN_REQUIRED'; end if;
  update public.cluff_promotion_requests set status='cancelled',reviewed_at=now()
    where id=p_request_id and profile_id=auth.uid() and status='pending';
  if not found then raise exception 'REQUEST_NOT_PENDING'; end if;
end;
$$;
revoke all on function public.cluff_cancel_promotion(uuid) from public,anon,authenticated;
grant execute on function public.cluff_cancel_promotion(uuid) to authenticated;

-- SQL Editor administrator only. Approve ONLY after independent payment verification
-- or for an explicitly free test. This function itself does not check payments.
create or replace function public.cluff_admin_review_promotion(p_request_id uuid,p_approve boolean)
returns void language plpgsql set search_path='' as $$
declare
  req public.cluff_promotion_requests%rowtype;
  uid uuid;
  current_end timestamptz;
  published boolean;
  end_time timestamptz;
begin
  if p_approve is null then raise exception 'DECISION_REQUIRED'; end if;
  select profile_id into uid from public.cluff_promotion_requests where id=p_request_id;
  if not found then raise exception 'REQUEST_NOT_FOUND'; end if;
  -- Lock in the same order as cluff_request_promotion.
  select p.boost_until,p.is_public into current_end,published from public.profiles p where p.id=uid for update;
  select * into req from public.cluff_promotion_requests where id=p_request_id for update;
  if not found or req.status<>'pending' then raise exception 'REQUEST_NOT_PENDING'; end if;
  if p_approve then
    if published is not true then raise exception 'PUBLIC_PROFILE_REQUIRED'; end if;
    if current_end>now() then raise exception 'PROMOTION_ALREADY_ACTIVE'; end if;
    end_time:=now()+make_interval(days=>req.duration_days);
    update public.profiles set promotion_tier=req.tier,boost_until=end_time where id=uid;
    update public.cluff_promotion_requests set status='approved',reviewed_at=now(),starts_at=now(),ends_at=end_time where id=req.id;
  else
    update public.cluff_promotion_requests set status='declined',reviewed_at=now() where id=req.id;
  end if;
end;
$$;
revoke all on function public.cluff_admin_review_promotion(uuid,boolean) from public,anon,authenticated,service_role;
grant execute on function public.cluff_admin_review_promotion(uuid,boolean) to postgres;
commit;
notify pgrst,'reload schema';
