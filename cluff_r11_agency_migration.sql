-- Run on staging after existing CLUFF migrations. Existing expiration dates and member rows are preserved.
begin;
do $$ declare r record; begin
 for r in select conrelid::regclass as tbl,conname from pg_constraint where contype='c' and conrelid in ('public.cluff_hub_plans'::regclass,'public.cluff_hub_agencies'::regclass) and (pg_get_constraintdef(oid) like '%member_limit%' or pg_get_constraintdef(oid) like '%tier%') loop
 execute format('alter table %s drop constraint %I',r.tbl,r.conname); end loop;
end $$;
alter table public.cluff_hub_agencies alter column member_limit drop not null;
update public.cluff_hub_agencies set member_limit=null;
update public.cluff_hub_plans set member_limit=null where service='agency';
insert into public.cluff_hub_plans(id,service,tier,days,cost,member_limit) values
 ('agency-starter','agency','starter',7,14900,null),('agency-plus','agency','plus',15,29900,null),('agency-standard','agency','standard',30,49900,null),('agency-premium','agency','premium',60,99900,null),('agency-elite','agency','elite',90,199900,null)
on conflict(id) do update set days=excluded.days,cost=excluded.cost,member_limit=null;
alter table public.cluff_hub_plans add constraint r11_plan_tier check ((service='promotion' and tier in ('boost','plus','premium','elite') and member_limit is null) or (service='agency' and tier in ('starter','plus','standard','premium','elite') and member_limit is null));
alter table public.cluff_hub_agencies add constraint r11_agency_tier check(tier in ('starter','plus','standard','premium','elite')), add constraint r11_agency_unlimited check(member_limit is null);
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
  update public.cluff_hub_agency_members set status='approved' where id=m.id;
  update public.cluff_hub_agency_members set status='rejected' where profile_id=m.profile_id and id<>m.id and status='pending';
 else update public.cluff_hub_agency_members set status='rejected' where id=m.id;
 end if;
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
commit;
