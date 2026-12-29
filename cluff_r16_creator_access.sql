-- R16: private creative-work draft entitlement. Apply after R12, R13 and R15.
-- Active, paid agency OWNER only; credit is the existing simulated Beta credit.
begin;

create or replace function public.cluff_creator_can_edit(p_agency uuid)
returns boolean language sql stable security definer set search_path='' as $$
 select auth.uid() is not null and public.cluff_hub_enabled() and exists (
  select 1
  from public.cluff_hub_agencies a
  join public.cluff_hub_plans p on p.id=a.plan_id and p.service='agency'
  where a.id=p_agency and a.owner_id=auth.uid()
    and a.status='active' and a.expires_at>now()
    and exists (
     select 1 from public.cluff_hub_ledger l
     where l.profile_id=auth.uid() and l.source_id=a.id
       and l.description='agency_creation' and l.delta<0
    )
    and not exists (
     select 1 from public.cluff_hub_ledger l
     where l.profile_id=auth.uid() and l.source_id=a.id
       and l.description='agency_refund' and l.delta>0
    )
 )
$$;
revoke all on function public.cluff_creator_can_edit(uuid) from public,anon,authenticated;
grant execute on function public.cluff_creator_can_edit(uuid) to authenticated;

-- Return only the caller's entitlement, never another owner's details.
create or replace function public.cluff_creator_agency_access()
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare a public.cluff_hub_agencies%rowtype;
begin
 if auth.uid() is null then return jsonb_build_object('status','signed_out'); end if;
 if not public.cluff_hub_enabled() then return jsonb_build_object('status','unavailable'); end if;
 select * into a from public.cluff_hub_agencies
 where owner_id=auth.uid() and status in ('active','pending','suspended')
 order by created_at desc limit 1;
 if not found then return jsonb_build_object('status','package_required'); end if;
 if a.status='pending' then return jsonb_build_object('status','pending'); end if;
 if a.status='suspended' then return jsonb_build_object('status','suspended'); end if;
 if a.expires_at is null or a.expires_at<=now() then return jsonb_build_object('status','expired'); end if;
 if not public.cluff_creator_can_edit(a.id) then return jsonb_build_object('status','package_required'); end if;
 return jsonb_build_object('status','active','agency',jsonb_build_object(
   'id',a.id,'owner_id',a.owner_id,'name',a.name,'status',a.status,'expires_at',a.expires_at
 ));
end $$;
revoke all on function public.cluff_creator_agency_access() from public,anon,authenticated;
grant execute on function public.cluff_creator_agency_access() to authenticated;

-- Enforce the same entitlement on direct API writes. Keep existing private read/delete
-- permissions so the owner can remove their data even after expiry.
drop policy if exists creator_owner_insert on public.cluff_creator_drafts;
create policy creator_owner_insert on public.cluff_creator_drafts for insert to authenticated
 with check(owner_id=auth.uid() and public.cluff_creator_can_edit(agency_id));
drop policy if exists creator_owner_update on public.cluff_creator_drafts;
create policy creator_owner_update on public.cluff_creator_drafts for update to authenticated
 using(owner_id=auth.uid() and public.cluff_creator_can_edit(agency_id))
 with check(owner_id=auth.uid() and public.cluff_creator_can_edit(agency_id));
commit;
