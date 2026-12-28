-- CLUFF platform beta. Apply ONLY after base schema/communities migrations.
-- Run on a staging Supabase project. No real payment collection is included.
begin;
alter table public.profiles add column if not exists boost_until timestamptz;
alter table public.profiles add column if not exists is_verified boolean not null default false;
alter table public.profiles add column if not exists promotion_tier text;
alter table public.profiles drop constraint if exists profiles_promotion_tier_check;
alter table public.profiles add constraint profiles_promotion_tier_check check (promotion_tier in ('boost','plus','premium','elite'));
revoke insert,update on public.profiles from public,anon,authenticated;
revoke insert (boost_until,is_verified,promotion_tier),update (boost_until,is_verified,promotion_tier) on public.profiles from public,anon,authenticated;
grant insert (id,display_name,age,area,photo_url,cover_url,bio,interests,is_public),
 update (id,display_name,age,area,photo_url,cover_url,bio,interests,is_public) on public.profiles to authenticated;
create or replace view public.member_directory with (security_barrier=true) as
select p.id,p.display_name,p.age,p.area,p.photo_url,p.interests,
case when c.share_contacts then c.line_id else null end as line_id,
null::text as whatsapp,p.cover_url,p.bio,p.boost_until,p.is_verified,p.promotion_tier
from public.profiles p left join public.profile_contacts c on c.profile_id=p.id where p.is_public=true;
grant select on public.member_directory to anon,authenticated;

-- Old USDT order history stays intact. Disable old public purchase endpoint.
do $$ begin
 if to_regprocedure('public.cluff_request_promotion(text,numeric,integer)') is not null then
   execute 'revoke execute on function public.cluff_request_promotion(text,numeric,integer) from public,anon,authenticated';
 end if;
end $$;

create table if not exists public.cluff_hub_settings (
 id boolean primary key default true check(id), beta_enabled boolean not null default false
);
insert into public.cluff_hub_settings(id) values(true) on conflict do nothing;
create table if not exists public.cluff_hub_admins(user_id uuid primary key references auth.users(id) on delete cascade);
create or replace function public.cluff_hub_is_admin() returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.cluff_hub_admins where user_id=auth.uid())
$$;
create or replace function public.cluff_hub_enabled() returns boolean language sql stable security definer set search_path='' as $$
 select coalesce((select beta_enabled from public.cluff_hub_settings where id=true),false)
$$;
create or replace function public.cluff_hub_require_member() returns uuid language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid();
begin
 if not public.cluff_hub_enabled() then raise exception 'BETA_DISABLED'; end if;
 if uid is null then raise exception 'SIGN_IN_REQUIRED'; end if;
 if not exists(select 1 from public.profiles where id=uid and is_public) then raise exception 'PUBLIC_PROFILE_REQUIRED'; end if;
 return uid;
end $$;
create or replace function public.cluff_hub_require_admin() returns uuid language plpgsql security definer set search_path='' as $$
begin
 if not public.cluff_hub_is_admin() then raise exception 'ADMIN_REQUIRED'; end if;
 if not public.cluff_hub_enabled() then raise exception 'BETA_DISABLED'; end if;
 return auth.uid();
end $$;

create table if not exists public.cluff_hub_plans(
 id text primary key, service text not null check(service in ('promotion','agency')),
 tier text not null, days int not null check(days between 1 and 365),
 cost bigint not null check(cost>0), member_limit int, enabled boolean not null default true,
 check((service='promotion' and tier in ('boost','plus','premium','elite') and member_limit is null)
 or (service='agency' and tier in ('standard','premium','elite') and member_limit between 1 and 500))
);
-- Integer satang of TEST credits only. These are not customer funds.
insert into public.cluff_hub_plans(id,service,tier,days,cost,member_limit) values
 ('boost-7','promotion','boost',7,19900,null),('boost-14','promotion','boost',14,37900,null),('boost-28','promotion','boost',28,69900,null),
 ('plus-7','promotion','plus',7,39900,null),('plus-14','promotion','plus',14,74900,null),('plus-28','promotion','plus',28,139900,null),
 ('premium-7','promotion','premium',7,79900,null),('premium-14','promotion','premium',14,149900,null),('premium-28','promotion','premium',28,279900,null),
 ('elite-7','promotion','elite',7,129900,null),('elite-14','promotion','elite',14,244900,null),('elite-28','promotion','elite',28,459900,null),
 ('agency-standard','agency','standard',30,49900,20),('agency-premium','agency','premium',30,99900,50),('agency-elite','agency','elite',30,199900,150)
on conflict(id) do nothing;
create table if not exists public.cluff_hub_wallets(
 profile_id uuid primary key references public.profiles(id) on delete cascade,
 balance bigint not null default 0 check(balance>=0)
);
create table if not exists public.cluff_hub_ledger(
 id uuid primary key default gen_random_uuid(),profile_id uuid not null references public.profiles(id) on delete cascade,
 delta bigint not null check(delta<>0),description text not null,source_id uuid not null,
 created_at timestamptz not null default now(), unique(description,source_id)
);
create table if not exists public.cluff_hub_topups(
 id uuid primary key default gen_random_uuid(),profile_id uuid not null references public.profiles(id) on delete cascade,
 amount bigint not null check(amount between 10000 and 5000000),status text not null default 'pending' check(status in ('pending','approved','rejected')),
 created_at timestamptz not null default now(),reviewed_at timestamptz,reviewer uuid
);
create unique index if not exists hub_topup_pending on public.cluff_hub_topups(profile_id) where status='pending';
create table if not exists public.cluff_hub_promotions(
 id uuid primary key default gen_random_uuid(),profile_id uuid not null references public.profiles(id) on delete cascade,
 plan_id text not null references public.cluff_hub_plans(id),tier text not null check(tier in ('boost','plus','premium','elite')),cost bigint not null check(cost>0),
 starts_at timestamptz not null,ends_at timestamptz not null,created_at timestamptz not null default now()
);
create table if not exists public.cluff_hub_agencies(
 id uuid primary key default gen_random_uuid(), owner_id uuid not null references public.profiles(id) on delete cascade,
 name text not null check(char_length(trim(name)) between 2 and 48),
 bio text not null default '' check(char_length(bio)<=400),
 plan_id text not null references public.cluff_hub_plans(id), tier text not null check(tier in ('standard','premium','elite')),
 member_limit int not null check(member_limit between 1 and 500), days int not null check(days>0),cost bigint not null check(cost>0),
 status text not null default 'pending' check(status in ('pending','active','rejected','suspended')),
 expires_at timestamptz,created_at timestamptz not null default now()
);
create unique index if not exists hub_agency_name on public.cluff_hub_agencies(lower(trim(name))) where status in ('pending','active','suspended');
create unique index if not exists hub_one_agency_owner on public.cluff_hub_agencies(owner_id) where status in ('pending','active','suspended');
create table if not exists public.cluff_hub_agency_members(
 id uuid primary key default gen_random_uuid(),agency_id uuid not null references public.cluff_hub_agencies(id) on delete cascade,
 profile_id uuid not null references public.profiles(id) on delete cascade,
 status text not null default 'pending' check(status in ('pending','approved','rejected','left')),
 created_at timestamptz not null default now(), unique(agency_id,profile_id)
);
create unique index if not exists hub_one_approved_agency on public.cluff_hub_agency_members(profile_id) where status='approved';

create table if not exists public.cluff_hub_verifications(
 id uuid primary key default gen_random_uuid(),profile_id uuid not null references public.profiles(id) on delete cascade,
 photo_snapshot text not null, status text not null default 'pending' check(status in ('pending','approved','rejected')),
 created_at timestamptz not null default now(),reviewed_at timestamptz,reviewer uuid
);
create unique index if not exists hub_verification_pending on public.cluff_hub_verifications(profile_id) where status='pending';
create table if not exists public.cluff_hub_videos(
 id uuid primary key default gen_random_uuid(),profile_id uuid not null references public.profiles(id) on delete cascade,
 storage_path text not null unique, kind text not null check(kind in ('reel','video')),
 caption text not null default '' check(char_length(caption)<=1000),
 duration_seconds numeric not null check(duration_seconds>0 and duration_seconds<=900),
 width int not null check(width between 1 and 1920),height int not null check(height between 1 and 1920),
 status text not null default 'pending' check(status in ('pending','published','rejected','removed')),
 created_at timestamptz not null default now(),reviewed_at timestamptz,
 check(kind<>'reel' or height>width)
);
create index if not exists hub_videos_feed on public.cluff_hub_videos(status,kind,created_at desc);
create table if not exists public.cluff_hub_video_likes(
 video_id uuid references public.cluff_hub_videos(id) on delete cascade,profile_id uuid references public.profiles(id) on delete cascade, primary key(video_id,profile_id)
);
create table if not exists public.cluff_hub_video_saves(
 video_id uuid references public.cluff_hub_videos(id) on delete cascade,profile_id uuid references public.profiles(id) on delete cascade, primary key(video_id,profile_id)
);
create table if not exists public.cluff_hub_video_comments(
 id uuid primary key default gen_random_uuid(),video_id uuid not null references public.cluff_hub_videos(id) on delete cascade,
 profile_id uuid not null references public.profiles(id) on delete cascade,
 body text not null check(char_length(trim(body)) between 1 and 1000),created_at timestamptz not null default now()
);
create table if not exists public.cluff_hub_reports(
 id uuid primary key default gen_random_uuid(),reporter uuid not null references public.profiles(id) on delete cascade,
 video_id uuid not null references public.cluff_hub_videos(id) on delete cascade,
 reason text not null check(char_length(trim(reason)) between 3 and 500),status text not null default 'pending' check(status in ('pending','resolved','dismissed')),
 created_at timestamptz not null default now(), unique(reporter,video_id)
);
create table if not exists public.cluff_hub_audit(
 id bigint generated always as identity primary key,admin_id uuid not null,action text not null,target_id uuid not null,created_at timestamptz not null default now()
);

-- Every new table is RLS read-only to clients; all writes occur in checked RPCs.
do $$ declare t text; begin
 foreach t in array array['settings','admins','plans','wallets','ledger','topups','promotions','agencies','agency_members','verifications','videos','video_likes','video_saves','video_comments','reports','audit'] loop
  execute format('alter table public.%I enable row level security','cluff_hub_'||t);
  execute format('revoke all on public.%I from public,anon,authenticated','cluff_hub_'||t);
 end loop;
end $$;
grant select on public.cluff_hub_plans,public.cluff_hub_agencies,public.cluff_hub_videos,public.cluff_hub_video_comments to anon,authenticated;
grant select on public.cluff_hub_wallets,public.cluff_hub_ledger,public.cluff_hub_topups,public.cluff_hub_promotions,public.cluff_hub_agency_members,public.cluff_hub_verifications,public.cluff_hub_video_likes,public.cluff_hub_video_saves,public.cluff_hub_reports,public.cluff_hub_audit to authenticated;
-- Drop only policies belonging to this migration so reruns are safe.
do $$ declare r record; begin
 for r in select tablename,policyname from pg_policies where schemaname='public' and left(tablename,10)='cluff_hub_' and left(policyname,4)='hub_' loop
   execute format('drop policy %I on public.%I',r.policyname,r.tablename);
 end loop;
end $$;
create policy hub_plans_read on public.cluff_hub_plans for select using(enabled or public.cluff_hub_is_admin());
create policy hub_wallet_read on public.cluff_hub_wallets for select using(profile_id=auth.uid() or public.cluff_hub_is_admin());
create policy hub_ledger_read on public.cluff_hub_ledger for select using(profile_id=auth.uid() or public.cluff_hub_is_admin());
create policy hub_topup_read on public.cluff_hub_topups for select using(profile_id=auth.uid() or public.cluff_hub_is_admin());
create policy hub_promo_read on public.cluff_hub_promotions for select using(profile_id=auth.uid() or public.cluff_hub_is_admin());
create policy hub_agency_read on public.cluff_hub_agencies for select using((public.cluff_hub_enabled() and status='active' and expires_at>now()) or owner_id=auth.uid() or public.cluff_hub_is_admin());
create policy hub_members_read on public.cluff_hub_agency_members for select using(profile_id=auth.uid() or public.cluff_hub_is_admin() or exists(select 1 from public.cluff_hub_agencies a where a.id=agency_id and a.owner_id=auth.uid()));
create policy hub_verify_read on public.cluff_hub_verifications for select using(profile_id=auth.uid() or public.cluff_hub_is_admin());
create or replace function public.cluff_hub_video_public(p_id uuid) returns boolean language sql stable security definer set search_path='' as $$
 select public.cluff_hub_enabled() and exists(select 1 from public.cluff_hub_videos v join public.profiles p on p.id=v.profile_id where v.id=p_id and v.status='published' and p.is_public)
$$;
create policy hub_videos_read on public.cluff_hub_videos for select using(public.cluff_hub_video_public(id) or profile_id=auth.uid() or public.cluff_hub_is_admin());
create policy hub_likes_read on public.cluff_hub_video_likes for select using(profile_id=auth.uid());
create policy hub_saves_read on public.cluff_hub_video_saves for select using(profile_id=auth.uid());
create policy hub_comments_read on public.cluff_hub_video_comments for select using(public.cluff_hub_video_public(video_id) or profile_id=auth.uid() or public.cluff_hub_is_admin());
create policy hub_reports_read on public.cluff_hub_reports for select using(reporter=auth.uid() or public.cluff_hub_is_admin());
create policy hub_audit_read on public.cluff_hub_audit for select using(public.cluff_hub_is_admin());

-- Atomic balance update: private helper. No client grants.
create or replace function public.cluff_hub_move_credit(p_uid uuid,p_delta bigint,p_description text,p_source uuid) returns void language plpgsql security definer set search_path='' as $$
begin
 insert into public.cluff_hub_wallets(profile_id) values(p_uid) on conflict do nothing;
 update public.cluff_hub_wallets set balance=balance+p_delta where profile_id=p_uid and balance+p_delta>=0;
 if not found then raise exception 'INSUFFICIENT_CREDIT'; end if;
 insert into public.cluff_hub_ledger(profile_id,delta,description,source_id) values(p_uid,p_delta,p_description,p_source);
end $$;
create or replace function public.cluff_hub_topup(p_amount bigint) returns uuid language plpgsql security definer set search_path='' as $$
declare uid uuid:=public.cluff_hub_require_member(); result uuid;
begin
 if p_amount is null or p_amount not between 10000 and 5000000 then raise exception 'INVALID_AMOUNT'; end if;
 insert into public.cluff_hub_topups(profile_id,amount) values(uid,p_amount) returning id into result;
 return result;
end $$;
create or replace function public.cluff_hub_buy_promotion(p_plan text,p_cost bigint) returns uuid language plpgsql security definer set search_path='' as $$
declare uid uuid:=public.cluff_hub_require_member(); plan public.cluff_hub_plans%rowtype; rid uuid:=gen_random_uuid(); current_end timestamptz; finish timestamptz;
begin
 select * into plan from public.cluff_hub_plans where id=p_plan and service='promotion' and enabled;
 if not found or plan.cost is distinct from p_cost then raise exception 'PLAN_CHANGED'; end if;
 select boost_until into current_end from public.profiles where id=uid and is_public for update;
 if not found then raise exception 'PUBLIC_PROFILE_REQUIRED'; end if;
 if current_end>now() then raise exception 'PROMOTION_ACTIVE'; end if;
 perform public.cluff_hub_move_credit(uid,-plan.cost,'promotion',rid);
 finish:=now()+make_interval(days=>plan.days);
 insert into public.cluff_hub_promotions(id,profile_id,plan_id,tier,cost,starts_at,ends_at) values(rid,uid,plan.id,plan.tier,plan.cost,now(),finish);
 update public.profiles set promotion_tier=plan.tier,boost_until=finish where id=uid;
 return rid;
end $$;
create or replace function public.cluff_hub_create_agency(p_plan text,p_cost bigint,p_name text,p_bio text) returns uuid language plpgsql security definer set search_path='' as $$
declare uid uuid:=public.cluff_hub_require_member(); plan public.cluff_hub_plans%rowtype; rid uuid:=gen_random_uuid();
begin
 select * into plan from public.cluff_hub_plans where id=p_plan and service='agency' and enabled;
 if not found or plan.cost is distinct from p_cost then raise exception 'PLAN_CHANGED'; end if;
 perform 1 from public.profiles where id=uid and is_public for update;
 if not found then raise exception 'PUBLIC_PROFILE_REQUIRED'; end if;
 if exists(select 1 from public.cluff_hub_agency_members m join public.cluff_hub_agencies a on a.id=m.agency_id where m.profile_id=uid and m.status='approved' and a.status='active' and a.expires_at>now()) then raise exception 'ALREADY_IN_AGENCY'; end if;
 perform public.cluff_hub_move_credit(uid,-plan.cost,'agency_creation',rid);
 insert into public.cluff_hub_agencies(id,owner_id,name,bio,plan_id,tier,member_limit,days,cost) values(rid,uid,trim(p_name),coalesce(trim(p_bio),''),plan.id,plan.tier,plan.member_limit,plan.days,plan.cost);
 return rid;
end $$;
create or replace function public.cluff_hub_agency_renew(p_id uuid,p_cost bigint) returns void language plpgsql security definer set search_path='' as $$
declare uid uuid:=public.cluff_hub_require_member(); a public.cluff_hub_agencies%rowtype; plan public.cluff_hub_plans%rowtype;
begin
 select * into a from public.cluff_hub_agencies where id=p_id and owner_id=uid and status='active' for update;
 if not found then raise exception 'NOT_AVAILABLE'; end if;
 select * into plan from public.cluff_hub_plans where id=a.plan_id and enabled and service='agency';
 if not found or plan.cost is distinct from p_cost then raise exception 'PLAN_CHANGED'; end if;
 perform public.cluff_hub_move_credit(uid,-plan.cost,'agency_renewal',gen_random_uuid());
 update public.cluff_hub_agencies set expires_at=greatest(now(),expires_at)+make_interval(days=>plan.days),cost=plan.cost,days=plan.days where id=p_id;
end $$;
create or replace function public.cluff_hub_agency_apply(p_id uuid) returns void language plpgsql security definer set search_path='' as $$
declare uid uuid:=public.cluff_hub_require_member(); a public.cluff_hub_agencies%rowtype;
begin
 select * into a from public.cluff_hub_agencies where id=p_id and status='active' and expires_at>now() for update;
 if not found then raise exception 'NOT_AVAILABLE'; end if;
 if a.owner_id=uid then raise exception 'ALREADY_IN_AGENCY'; end if;
 perform 1 from public.profiles where id=uid for update;
 if exists(select 1 from public.cluff_hub_agencies where owner_id=uid and status in ('active','pending','suspended')) then raise exception 'ALREADY_IN_AGENCY'; end if;
 if exists(select 1 from public.cluff_hub_agency_members where profile_id=uid and status='approved') then raise exception 'ALREADY_IN_AGENCY'; end if;
 insert into public.cluff_hub_agency_members(agency_id,profile_id) values(p_id,uid)
 on conflict(agency_id,profile_id) do update set status='pending',created_at=now() where cluff_hub_agency_members.status in ('left','rejected');
end $$;
create or replace function public.cluff_hub_agency_member_review(p_request uuid,p_approve boolean) returns void language plpgsql security definer set search_path='' as $$
declare uid uuid:=public.cluff_hub_require_member(); a public.cluff_hub_agencies%rowtype; m public.cluff_hub_agency_members%rowtype;
begin
 if p_approve is null then raise exception 'INVALID_DECISION'; end if;
 select * into m from public.cluff_hub_agency_members where id=p_request;
 if not found then raise exception 'NOT_AVAILABLE'; end if;
 select * into a from public.cluff_hub_agencies where id=m.agency_id and owner_id=uid and status='active' and expires_at>now() for update;
 if not found then raise exception 'NOT_AVAILABLE'; end if;
 perform 1 from public.profiles where id=m.profile_id and is_public for update;
 if not found then raise exception 'PUBLIC_PROFILE_REQUIRED'; end if;
 select * into m from public.cluff_hub_agency_members where id=p_request and status='pending' for update;
 if not found then raise exception 'NOT_AVAILABLE'; end if;
 if p_approve then
  if exists(select 1 from public.cluff_hub_agencies where owner_id=m.profile_id and status in ('active','pending','suspended')) or exists(select 1 from public.cluff_hub_agency_members where profile_id=m.profile_id and status='approved') then raise exception 'ALREADY_IN_AGENCY'; end if;
  if (select count(*) from public.cluff_hub_agency_members where agency_id=a.id and status='approved')+1>=a.member_limit then raise exception 'AGENCY_FULL'; end if;
  update public.cluff_hub_agency_members set status='approved' where id=m.id;
  update public.cluff_hub_agency_members set status='rejected' where profile_id=m.profile_id and id<>m.id and status='pending';
 else update public.cluff_hub_agency_members set status='rejected' where id=m.id;
 end if;
end $$;
create or replace function public.cluff_hub_agency_leave(p_id uuid) returns void language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid();
begin
 if uid is null then raise exception 'SIGN_IN_REQUIRED'; end if;
 update public.cluff_hub_agency_members m set status='left' where m.id=p_id and m.status in ('pending','approved') and
 (m.profile_id=uid or exists(select 1 from public.cluff_hub_agencies a where a.id=m.agency_id and a.owner_id=uid));
 if not found then raise exception 'NOT_AVAILABLE'; end if;
end $$;

-- Verified is separate from paid rank. Revoke badge automatically if avatar changes.
create or replace function public.cluff_hub_reset_verified() returns trigger language plpgsql set search_path='' as $$
begin
 if new.photo_url is distinct from old.photo_url then new.is_verified:=false; end if;
 return new;
end $$;
drop trigger if exists hub_reset_verified on public.profiles;
create trigger hub_reset_verified before update on public.profiles for each row execute function public.cluff_hub_reset_verified();
create or replace function public.cluff_hub_verify_request() returns uuid language plpgsql security definer set search_path='' as $$
declare uid uuid:=public.cluff_hub_require_member(); pic text; rid uuid;
begin
 select photo_url into pic from public.profiles where id=uid and not is_verified;
 if pic is null then raise exception 'PHOTO_REQUIRED_OR_ALREADY_VERIFIED'; end if;
 insert into public.cluff_hub_verifications(profile_id,photo_snapshot) values(uid,pic) returning id into rid;
 return rid;
end $$;

-- Video objects are PRIVATE and only available through short-lived signed URLs.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('cluff-beta-videos','cluff-beta-videos',false,52428800,array['video/mp4','video/webm'])
on conflict(id) do update set public=false,file_size_limit=52428800,allowed_mime_types=excluded.allowed_mime_types;
create or replace function public.cluff_hub_storage_read(p_path text) returns boolean language sql stable security definer set search_path='' as $$
 select public.cluff_hub_is_admin() or split_part(p_path,'/',1)=auth.uid()::text or exists(
 select 1 from public.cluff_hub_videos v where v.storage_path=p_path and public.cluff_hub_video_public(v.id))
$$;
drop policy if exists hub_video_upload on storage.objects;
drop policy if exists hub_video_read on storage.objects;
drop policy if exists hub_video_delete on storage.objects;
create policy hub_video_upload on storage.objects for insert to authenticated with check(
 bucket_id='cluff-beta-videos' and public.cluff_hub_enabled() and (storage.foldername(name))[1]=auth.uid()::text
 and name ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}\.(mp4|webm)$'
 and exists(select 1 from public.profiles where id=auth.uid() and is_public));
create policy hub_video_read on storage.objects for select to anon,authenticated using(bucket_id='cluff-beta-videos' and public.cluff_hub_storage_read(name));
-- Only remove unregistered failed uploads through client. Moderated files are retained for review.
create or replace function public.cluff_hub_storage_delete(p_path text) returns boolean language sql stable security definer set search_path='' as $$
 select split_part(p_path,'/',1)=auth.uid()::text and not exists(select 1 from public.cluff_hub_videos where storage_path=p_path)
$$;
create policy hub_video_delete on storage.objects for delete to authenticated using(bucket_id='cluff-beta-videos' and public.cluff_hub_storage_delete(name));
create or replace function public.cluff_hub_video_submit(p_path text,p_kind text,p_caption text,p_duration numeric,p_width int,p_height int) returns uuid language plpgsql security definer set search_path='' as $$
declare uid uuid:=public.cluff_hub_require_member(); rank text; max_sec int; max_short int; rid uuid;
begin
 select case when boost_until>now() then coalesce(promotion_tier,'boost') else 'free' end into rank from public.profiles where id=uid for update;
 max_sec:=case rank when 'elite' then 900 when 'premium' then 600 when 'plus' then 300 when 'boost' then 180 else 60 end;
 max_short:=2160;
 if p_width is null or p_height is null or p_duration is null or p_duration::text in ('NaN','Infinity','-Infinity') or p_duration<=0 or p_duration>max_sec or least(p_width,p_height)>max_short or greatest(p_width,p_height)>3840 or p_width<1 or p_height<1 then raise exception 'VIDEO_LIMIT'; end if;
 if p_kind is null or p_kind not in ('reel','video') or (p_kind='reel' and p_height<=p_width) then raise exception 'INVALID_VIDEO'; end if;
 if p_path is null or split_part(p_path,'/',1)<>uid::text or not exists(select 1 from storage.objects where bucket_id='cluff-beta-videos' and name=p_path) then raise exception 'FILE_NOT_FOUND'; end if;
 if (select count(*) from public.cluff_hub_videos where profile_id=uid and status='pending')>=3 then raise exception 'PENDING_LIMIT'; end if;
 insert into public.cluff_hub_videos(profile_id,storage_path,kind,caption,duration_seconds,width,height) values(uid,p_path,p_kind,coalesce(p_caption,''),p_duration,p_width,p_height) returning id into rid;
 return rid;
end $$;
create or replace function public.cluff_hub_video_remove(p_id uuid) returns void language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null then raise exception 'SIGN_IN_REQUIRED'; end if;
 update public.cluff_hub_videos set status='removed' where id=p_id and profile_id=auth.uid() and status<>'removed';
 if not found then raise exception 'NOT_AVAILABLE'; end if;
end $$;
create or replace function public.cluff_hub_video_counts(p_ids uuid[]) returns table(video_id uuid,likes bigint,comments bigint) language sql stable security definer set search_path='' as $$
 select v.id,(select count(*) from public.cluff_hub_video_likes l where l.video_id=v.id),(select count(*) from public.cluff_hub_video_comments c where c.video_id=v.id)
 from public.cluff_hub_videos v where v.id=any(p_ids[1:100]) and public.cluff_hub_video_public(v.id)
$$;
create or replace function public.cluff_hub_video_react(p_id uuid,p_kind text,p_set boolean) returns void language plpgsql security definer set search_path='' as $$
declare uid uuid:=public.cluff_hub_require_member();
begin
 if not public.cluff_hub_video_public(p_id) or p_set is null then raise exception 'NOT_AVAILABLE'; end if;
 if p_kind='like' then
  if p_set then insert into public.cluff_hub_video_likes values(p_id,uid) on conflict do nothing;
  else delete from public.cluff_hub_video_likes where video_id=p_id and profile_id=uid; end if;
 elsif p_kind='save' then
  if p_set then insert into public.cluff_hub_video_saves values(p_id,uid) on conflict do nothing;
  else delete from public.cluff_hub_video_saves where video_id=p_id and profile_id=uid; end if;
 else raise exception 'INVALID_ACTION'; end if;
end $$;
create or replace function public.cluff_hub_video_comment(p_id uuid,p_body text) returns void language plpgsql security definer set search_path='' as $$
declare uid uuid:=public.cluff_hub_require_member();
begin
 if not public.cluff_hub_video_public(p_id) then raise exception 'NOT_AVAILABLE'; end if;
 insert into public.cluff_hub_video_comments(video_id,profile_id,body) values(p_id,uid,trim(p_body));
end $$;
create or replace function public.cluff_hub_video_report(p_id uuid,p_reason text) returns void language plpgsql security definer set search_path='' as $$
declare uid uuid:=public.cluff_hub_require_member();
begin
 if not public.cluff_hub_video_public(p_id) then raise exception 'NOT_AVAILABLE'; end if;
 insert into public.cluff_hub_reports(reporter,video_id,reason) values(uid,p_id,trim(p_reason)) on conflict(reporter,video_id) do nothing;
end $$;

-- Admin receives only permission-checked operations. No service secret in frontend.
create or replace function public.cluff_hub_review(p_kind text,p_id uuid,p_approve boolean) returns void language plpgsql security definer set search_path='' as $$
declare admin uuid:=public.cluff_hub_require_admin(); topup public.cluff_hub_topups%rowtype; agency public.cluff_hub_agencies%rowtype; ver public.cluff_hub_verifications%rowtype; video public.cluff_hub_videos%rowtype;
begin
 if p_approve is null then raise exception 'INVALID_DECISION'; end if;
 if p_kind='topup' then
  select * into topup from public.cluff_hub_topups where id=p_id and status='pending' for update;
  if not found then raise exception 'NOT_AVAILABLE'; end if;
  if p_approve then perform public.cluff_hub_move_credit(topup.profile_id,topup.amount,'test_topup',topup.id); end if;
  update public.cluff_hub_topups set status=case when p_approve then 'approved' else 'rejected' end,reviewed_at=now(),reviewer=admin where id=p_id;
 elsif p_kind='agency' then
  select * into agency from public.cluff_hub_agencies where id=p_id and status='pending' for update;
  if not found then raise exception 'NOT_AVAILABLE'; end if;
  if p_approve then update public.cluff_hub_agencies set status='active',expires_at=now()+make_interval(days=>agency.days) where id=p_id;
  else perform public.cluff_hub_move_credit(agency.owner_id,agency.cost,'agency_refund',agency.id);
       update public.cluff_hub_agencies set status='rejected' where id=p_id; end if;
 elsif p_kind='verification' then
  select * into ver from public.cluff_hub_verifications where id=p_id and status='pending' for update;
  if not found then raise exception 'NOT_AVAILABLE'; end if;
  if p_approve then update public.profiles set is_verified=true where id=ver.profile_id and photo_url=ver.photo_snapshot and is_public;
   if not found then raise exception 'PHOTO_CHANGED'; end if;
  end if;
  update public.cluff_hub_verifications set status=case when p_approve then 'approved' else 'rejected' end,reviewed_at=now(),reviewer=admin where id=p_id;
 elsif p_kind='video' then
  select * into video from public.cluff_hub_videos where id=p_id and status='pending' for update;
  if not found then raise exception 'NOT_AVAILABLE'; end if;
  update public.cluff_hub_videos set status=case when p_approve then 'published' else 'rejected' end,reviewed_at=now() where id=p_id;
 elsif p_kind='report' then
  update public.cluff_hub_reports set status=case when p_approve then 'resolved' else 'dismissed' end where id=p_id and status='pending';
  if not found then raise exception 'NOT_AVAILABLE'; end if;
  if p_approve then update public.cluff_hub_videos set status='removed' where id=(select video_id from public.cluff_hub_reports where id=p_id); end if;
 elsif p_kind='revoke_verified' then
  update public.profiles set is_verified=false where id=p_id;
  if not found then raise exception 'NOT_AVAILABLE'; end if;
 elsif p_kind='suspend_agency' then
  update public.cluff_hub_agencies set status='suspended' where id=p_id and status='active';
  if not found then raise exception 'NOT_AVAILABLE'; end if;
 else raise exception 'INVALID_ACTION'; end if;
 insert into public.cluff_hub_audit(admin_id,action,target_id) values(admin,p_kind||case when p_approve then ':approved' else ':rejected' end,p_id);
end $$;

-- Active agency rooms: public roster, private member discussion.
create table if not exists public.cluff_hub_agency_posts(
 id uuid primary key default gen_random_uuid(),agency_id uuid not null references public.cluff_hub_agencies(id) on delete cascade,
 profile_id uuid not null references public.profiles(id) on delete cascade,
 body text not null check(char_length(trim(body)) between 1 and 2000),created_at timestamptz not null default now()
);
alter table public.cluff_hub_agency_posts enable row level security;
revoke all on public.cluff_hub_agency_posts from public,anon,authenticated;
grant select on public.cluff_hub_agency_posts to authenticated;
create or replace function public.cluff_hub_room_access(p_id uuid) returns boolean language sql stable security definer set search_path='' as $$
 select public.cluff_hub_enabled() and exists(select 1 from public.cluff_hub_agencies a where a.id=p_id and a.status='active' and a.expires_at>now()
 and (a.owner_id=auth.uid() or exists(select 1 from public.cluff_hub_agency_members m where m.agency_id=a.id and m.profile_id=auth.uid() and m.status='approved')))
$$;
drop policy if exists hub_agency_posts_read on public.cluff_hub_agency_posts;
create policy hub_agency_posts_read on public.cluff_hub_agency_posts for select using(public.cluff_hub_room_access(agency_id) or public.cluff_hub_is_admin());
create or replace function public.cluff_hub_agency_roster(p_id uuid) returns table(profile_id uuid,display_name text,photo_url text,role text) language sql stable security definer set search_path='' as $$
 select p.id,p.display_name,p.photo_url,'owner'::text from public.cluff_hub_agencies a join public.profiles p on p.id=a.owner_id where a.id=p_id and a.status='active' and a.expires_at>now() and p.is_public and public.cluff_hub_enabled()
 union all
 select p.id,p.display_name,p.photo_url,'member'::text from public.cluff_hub_agencies a join public.cluff_hub_agency_members m on m.agency_id=a.id and m.status='approved' join public.profiles p on p.id=m.profile_id
 where a.id=p_id and a.status='active' and a.expires_at>now() and p.is_public and public.cluff_hub_enabled()
$$;
create or replace function public.cluff_hub_agency_post(p_id uuid,p_body text) returns void language plpgsql security definer set search_path='' as $$
declare uid uuid:=public.cluff_hub_require_member();
begin
 if not public.cluff_hub_room_access(p_id) then raise exception 'NOT_AVAILABLE'; end if;
 insert into public.cluff_hub_agency_posts(agency_id,profile_id,body) values(p_id,uid,trim(p_body));
end $$;
-- Revoke EXECUTE on all hub functions by default; expose only checked entry points.
do $$ declare r record; begin
 for r in select p.oid::regprocedure as sig from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and left(p.proname,10)='cluff_hub_' loop
   execute format('revoke all on function %s from public,anon,authenticated',r.sig);
 end loop;
end $$;
grant execute on function public.cluff_hub_agency_roster(uuid),public.cluff_hub_room_access(uuid) to anon,authenticated;
grant execute on function public.cluff_hub_agency_post(uuid,text) to authenticated;
grant execute on function public.cluff_hub_enabled(),public.cluff_hub_is_admin(),public.cluff_hub_video_public(uuid),public.cluff_hub_storage_read(text),public.cluff_hub_video_counts(uuid[]) to anon,authenticated;
grant execute on function public.cluff_hub_topup(bigint),public.cluff_hub_buy_promotion(text,bigint),public.cluff_hub_create_agency(text,bigint,text,text),public.cluff_hub_agency_renew(uuid,bigint),public.cluff_hub_agency_apply(uuid),public.cluff_hub_agency_member_review(uuid,boolean),public.cluff_hub_agency_leave(uuid),public.cluff_hub_verify_request(),public.cluff_hub_storage_delete(text),public.cluff_hub_video_submit(text,text,text,numeric,int,int),public.cluff_hub_video_remove(uuid),public.cluff_hub_video_react(uuid,text,boolean),public.cluff_hub_video_comment(uuid,text),public.cluff_hub_video_report(uuid,text),public.cluff_hub_review(text,uuid,boolean) to authenticated;
commit;
notify pgrst,'reload schema';
