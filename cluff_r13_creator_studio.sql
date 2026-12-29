-- R13: optional private creative portfolio fields and 5 image slots.
-- Apply AFTER R12 on backed-up staging. Existing owner-only RLS remains in force.
begin;
create or replace function public.cluff_creator_valid_photos(p jsonb)
returns boolean language sql immutable strict set search_path='' as $$
 select case when jsonb_typeof(p)<>'array' then false
 when jsonb_array_length(p)>5 then false
 else not exists (
   select 1 from jsonb_array_elements(p) as x(v)
   where jsonb_typeof(v)<>'string'
      or length(v #>> '{}')>420000
      or (v #>> '{}') !~ '^data:image/jpeg;base64,[A-Za-z0-9+/]+={0,2}$'
 ) end
$$;

alter table public.cluff_creator_drafts
 add column if not exists age smallint check(age between 18 and 120),
 add column if not exists gender text check(gender in ('female','male','other')),
 add column if not exists rate_product integer check(rate_product between 0 and 10000000),
 add column if not exists rate_fashion integer check(rate_fashion between 0 and 10000000),
 add column if not exists rate_video integer check(rate_video between 0 and 10000000),
 add column if not exists rate_event integer check(rate_event between 0 and 10000000);

alter table public.cluff_creator_drafts drop constraint if exists creator_private_fees_scope;
alter table public.cluff_creator_drafts add constraint creator_private_fees_scope
 check ((rate_product is null and rate_fashion is null and rate_video is null and rate_event is null)
        or char_length(btrim(project))>=10);

grant insert(age,gender,rate_product,rate_fashion,rate_video,rate_event),
 update(age,gender,rate_product,rate_fashion,rate_video,rate_event)
 on public.cluff_creator_drafts to authenticated;
commit;
