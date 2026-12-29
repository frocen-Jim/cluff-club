-- R12: PRIVATE creative-work portfolio drafts; no public directory or booking API.
-- Run on a backed-up staging project AFTER cluff_platform_beta.sql and the R11 migration.
begin;

create or replace function public.cluff_creator_valid_photos(p jsonb)
returns boolean language sql immutable strict set search_path='' as $$
 select case when jsonb_typeof(p)<>'array' then false
 when jsonb_array_length(p)>4 then false
 else not exists (
   select 1 from jsonb_array_elements(p) as x(v)
   where jsonb_typeof(v)<>'string'
      or length(v #>> '{}')>420000
      or (v #>> '{}') !~ '^data:image/jpeg;base64,[A-Za-z0-9+/]+={0,2}$'
 ) end
$$;

create table if not exists public.cluff_creator_drafts (
 id uuid primary key default gen_random_uuid(),
 agency_id uuid not null references public.cluff_hub_agencies(id) on delete cascade,
 owner_id uuid not null references auth.users(id) on delete cascade,
 title text not null check (char_length(btrim(title)) between 2 and 80),
 category text not null check(category in ('modeling','event','creator','photo')),
 description text not null default '' check(char_length(description)<=800),
 project text not null default '' check(char_length(project)<=600),
 budget integer check(budget between 0 and 10000000 and char_length(btrim(project))>=10),
 photos jsonb not null default '[]'::jsonb check(public.cluff_creator_valid_photos(photos)),
 permission boolean not null default false,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 check(permission or photos='[]'::jsonb)
);
create index if not exists creator_drafts_agency_updated_idx on public.cluff_creator_drafts(agency_id,updated_at desc,id);
alter table public.cluff_creator_drafts enable row level security;
revoke all on public.cluff_creator_drafts from public,anon,authenticated;
grant select,delete on public.cluff_creator_drafts to authenticated;
grant insert(agency_id,owner_id,title,category,description,project,budget,photos,permission),
 update(title,category,description,project,budget,photos,permission,updated_at)
 on public.cluff_creator_drafts to authenticated;

-- No owner self-approval, publishing, public directory projection or contact details.
-- Permission is a private rights declaration, NOT independently verified consent.
drop policy if exists creator_owner_read on public.cluff_creator_drafts;
create policy creator_owner_read on public.cluff_creator_drafts for select to authenticated
 using(owner_id=auth.uid() and exists(
  select 1 from public.cluff_hub_agencies a where a.id=agency_id and a.owner_id=auth.uid()
 ));
drop policy if exists creator_owner_insert on public.cluff_creator_drafts;
create policy creator_owner_insert on public.cluff_creator_drafts for insert to authenticated
 with check(owner_id=auth.uid() and public.cluff_hub_enabled() and exists(
  select 1 from public.cluff_hub_agencies a where a.id=agency_id and a.owner_id=auth.uid() and a.status='active' and a.expires_at>now()
 ));
drop policy if exists creator_owner_update on public.cluff_creator_drafts;
create policy creator_owner_update on public.cluff_creator_drafts for update to authenticated
 using(owner_id=auth.uid() and public.cluff_hub_enabled() and exists(
  select 1 from public.cluff_hub_agencies a where a.id=agency_id and a.owner_id=auth.uid() and a.status='active' and a.expires_at>now()
 ))
 with check(owner_id=auth.uid() and public.cluff_hub_enabled() and exists(
  select 1 from public.cluff_hub_agencies a where a.id=agency_id and a.owner_id=auth.uid() and a.status='active' and a.expires_at>now()
 ));
drop policy if exists creator_owner_delete on public.cluff_creator_drafts;
create policy creator_owner_delete on public.cluff_creator_drafts for delete to authenticated
 using(owner_id=auth.uid() and exists(
  select 1 from public.cluff_hub_agencies a where a.id=agency_id and a.owner_id=auth.uid()
 ));
commit;
