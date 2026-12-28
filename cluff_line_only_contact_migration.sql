-- CLUFF: LINE-only public contact channel. No existing contact records are deleted.
-- Run in the Supabase SQL Editor after the existing schema/migrations.
begin;
create or replace view public.member_directory
with (security_barrier = true)
as
select
  p.id,
  p.display_name,
  p.age,
  p.area,
  p.photo_url,
  p.interests,
  case when c.share_contacts then c.line_id else null end as line_id,
  null::text as whatsapp,
  p.cover_url,
  p.bio
from public.profiles as p
left join public.profile_contacts as c on c.profile_id = p.id
where p.is_public = true;
grant select on public.member_directory to anon, authenticated;
commit;
