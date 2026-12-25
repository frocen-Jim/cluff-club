-- CLUFF profile cover, bio, and member photo posts.
-- Run after cluff_backend_schema.sql and the profile permission fix.

alter table public.profiles
  add column if not exists cover_url text,
  add column if not exists bio text not null default '';

create table if not exists public.profile_posts (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  photo_url text not null check (photo_url like 'https://%' and char_length(photo_url) <= 2048),
  caption text not null default '' check (char_length(caption) <= 300),
  is_public boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists profile_posts_owner_created_idx
  on public.profile_posts(profile_id, created_at desc);

alter table public.profile_posts enable row level security;

drop policy if exists "Public can read published member photos" on public.profile_posts;
create policy "Public can read published member photos"
on public.profile_posts for select to anon, authenticated
using (is_public or (select auth.uid()) = profile_id);

drop policy if exists "Owners can add their member photos" on public.profile_posts;
create policy "Owners can add their member photos"
on public.profile_posts for insert to authenticated
with check ((select auth.uid()) = profile_id);

drop policy if exists "Owners can delete their member photos" on public.profile_posts;
create policy "Owners can delete their member photos"
on public.profile_posts for delete to authenticated
using ((select auth.uid()) = profile_id);

grant select on public.profile_posts to anon, authenticated;
grant insert, delete on public.profile_posts to authenticated;

grant select, insert, update on public.profiles to authenticated;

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
  case when c.share_contacts then c.whatsapp else null end as whatsapp,
  p.cover_url,
  p.bio
from public.profiles as p
left join public.profile_contacts as c on c.profile_id = p.id
where p.is_public = true;

grant select on public.member_directory to anon, authenticated;
