-- Run once in Supabase SQL Editor to allow signed-in members to save their own CLUFF profile.
-- RLS keeps profile and contact rows limited to their owner; the public directory remains a view.

grant usage on schema public to authenticated;

alter table public.profiles enable row level security;
alter table public.profile_contacts enable row level security;

drop policy if exists "Public profiles and owners can read profiles" on public.profiles;
create policy "Public profiles and owners can read profiles"
on public.profiles for select to anon, authenticated
using (is_public or (select auth.uid()) = id);

drop policy if exists "Owners can insert their profile" on public.profiles;
create policy "Owners can insert their profile"
on public.profiles for insert to authenticated
with check ((select auth.uid()) = id);

drop policy if exists "Owners can update their profile" on public.profiles;
create policy "Owners can update their profile"
on public.profiles for update to authenticated
using ((select auth.uid()) = id)
with check ((select auth.uid()) = id);

drop policy if exists "Owners can read their contact settings" on public.profile_contacts;
create policy "Owners can read their contact settings"
on public.profile_contacts for select to authenticated
using ((select auth.uid()) = profile_id);

drop policy if exists "Owners can insert their contact settings" on public.profile_contacts;
create policy "Owners can insert their contact settings"
on public.profile_contacts for insert to authenticated
with check ((select auth.uid()) = profile_id);

drop policy if exists "Owners can update their contact settings" on public.profile_contacts;
create policy "Owners can update their contact settings"
on public.profile_contacts for update to authenticated
using ((select auth.uid()) = profile_id)
with check ((select auth.uid()) = profile_id);

grant select, insert, update on table public.profiles to authenticated;

grant select (id, display_name, age, area, photo_url, interests, is_public, created_at, updated_at),
      insert (id, display_name, age, area, photo_url, interests, is_public),
      update (display_name, age, area, photo_url, interests, is_public)
on public.profiles to authenticated;

grant select, insert, update on public.profile_contacts to authenticated;

grant select on public.member_directory to anon, authenticated;
