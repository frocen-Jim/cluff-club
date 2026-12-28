-- Run once in Supabase SQL Editor as postgres. Safe to rerun.
begin;
alter table public.profiles
  add column if not exists boost_until timestamptz,
  add column if not exists is_verified boolean not null default false;
-- Members may edit ordinary profile fields, never their own badge status.
revoke insert, update on public.profiles from public, anon, authenticated;
revoke insert (boost_until, is_verified), update (boost_until, is_verified) on public.profiles from public, anon, authenticated;
grant insert (id, display_name, age, area, photo_url, cover_url, bio, interests, is_public),
      update (id, display_name, age, area, photo_url, cover_url, bio, interests, is_public)
  on public.profiles to authenticated;
create or replace view public.member_directory with (security_barrier = true) as
select p.id, p.display_name, p.age, p.area, p.photo_url, p.interests,
  case when c.share_contacts then c.line_id else null end as line_id,
  null::text as whatsapp,
  p.cover_url, p.bio, p.boost_until, p.is_verified
from public.profiles p left join public.profile_contacts c on c.profile_id = p.id
where p.is_public = true;
grant select on public.member_directory to anon, authenticated;
commit;
notify pgrst, 'reload schema';
