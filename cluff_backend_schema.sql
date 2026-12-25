-- CLUFF backend foundation for Supabase (Postgres + Auth).
-- Apply this in the Supabase SQL editor after creating the project.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default 'สมาชิก CLUFF'
    check (char_length(display_name) between 1 and 32),
  age smallint check (age is null or age between 18 and 99),
  area text check (area is null or char_length(area) <= 100),
  photo_url text check (photo_url is null or (photo_url like 'https://%' and char_length(photo_url) <= 2048)),
  cover_url text check (cover_url is null or (cover_url like 'https://%' and char_length(cover_url) <= 2048)),
  bio text not null default '' check (char_length(bio) <= 500),
  interests text[] not null default '{}',
  is_public boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.profile_contacts (
  profile_id uuid primary key references public.profiles (id) on delete cascade,
  line_id text check (line_id is null or char_length(line_id) <= 80),
  whatsapp text check (whatsapp is null or char_length(whatsapp) <= 30),
  share_contacts boolean not null default false,
  updated_at timestamptz not null default now()
);

create table if not exists public.profile_posts (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles (id) on delete cascade,
  photo_url text not null check (photo_url like 'https://%' and char_length(photo_url) <= 2048),
  caption text not null default '' check (char_length(caption) <= 300),
  is_public boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.profile_post_reactions (
  post_id uuid not null references public.profile_posts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  reaction text not null default 'like' check (reaction in ('like','love','laugh','wow','sad','angry')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

create table if not exists public.profile_post_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.profile_posts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  body text not null check (char_length(trim(body)) between 1 and 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists profile_posts_owner_created_idx
  on public.profile_posts (profile_id, created_at desc);
create index if not exists profile_post_reactions_post_idx
  on public.profile_post_reactions(post_id);
create index if not exists profile_post_comments_post_created_idx
  on public.profile_post_comments(post_id, created_at asc);

create index if not exists profiles_public_area_idx
  on public.profiles (area) where is_public;
create index if not exists profiles_interests_idx
  on public.profiles using gin (interests);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists profile_contacts_set_updated_at on public.profile_contacts;
create trigger profile_contacts_set_updated_at
before update on public.profile_contacts
for each row execute function public.set_updated_at();

create or replace function public.create_profile_for_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(nullif(left(trim(new.raw_user_meta_data ->> 'display_name'), 32), ''), 'สมาชิก CLUFF')
  )
  on conflict (id) do nothing;

  insert into public.profile_contacts (profile_id)
  values (new.id)
  on conflict (profile_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created_cluff on auth.users;
create trigger on_auth_user_created_cluff
after insert on auth.users
for each row execute function public.create_profile_for_new_user();

alter table public.profiles enable row level security;
alter table public.profile_contacts enable row level security;
alter table public.profile_posts enable row level security;
alter table public.profile_post_reactions enable row level security;
alter table public.profile_post_comments enable row level security;

drop policy if exists "Public profiles and owners can read profiles" on public.profiles;
create policy "Public profiles and owners can read profiles"
on public.profiles for select
to anon, authenticated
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

drop policy if exists "Owners can delete their profile" on public.profiles;
create policy "Owners can delete their profile"
on public.profiles for delete to authenticated
using ((select auth.uid()) = id);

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

drop policy if exists "Owners can delete their contact settings" on public.profile_contacts;
create policy "Owners can delete their contact settings"
on public.profile_contacts for delete to authenticated
using ((select auth.uid()) = profile_id);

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

drop policy if exists "Owners can update their member photos" on public.profile_posts;
create policy "Owners can update their member photos"
on public.profile_posts for update to authenticated
using ((select auth.uid()) = profile_id)
with check ((select auth.uid()) = profile_id);

drop policy if exists "Public can read reactions on published posts" on public.profile_post_reactions;
create policy "Public can read reactions on published posts"
on public.profile_post_reactions for select to anon, authenticated
using (exists (select 1 from public.profile_posts p where p.id=post_id and (p.is_public or p.profile_id=(select auth.uid()))) or user_id=(select auth.uid()));

drop policy if exists "Members can add their own post reactions" on public.profile_post_reactions;
create policy "Members can add their own post reactions"
on public.profile_post_reactions for insert to authenticated
with check (user_id=(select auth.uid()) and exists (select 1 from public.profile_posts p where p.id=post_id and p.is_public));

drop policy if exists "Members can update their own post reactions" on public.profile_post_reactions;
create policy "Members can update their own post reactions"
on public.profile_post_reactions for update to authenticated
using (user_id=(select auth.uid())) with check (user_id=(select auth.uid()));

drop policy if exists "Members can remove their own post reactions" on public.profile_post_reactions;
create policy "Members can remove their own post reactions"
on public.profile_post_reactions for delete to authenticated
using (user_id=(select auth.uid()));

drop policy if exists "Public can read comments on published posts" on public.profile_post_comments;
create policy "Public can read comments on published posts"
on public.profile_post_comments for select to anon, authenticated
using (exists (select 1 from public.profile_posts p where p.id=post_id and (p.is_public or p.profile_id=(select auth.uid()))) or user_id=(select auth.uid()));

drop policy if exists "Members can comment on published posts" on public.profile_post_comments;
create policy "Members can comment on published posts"
on public.profile_post_comments for insert to authenticated
with check (user_id=(select auth.uid()) and char_length(trim(body)) between 1 and 1000 and exists (select 1 from public.profile_posts p where p.id=post_id and p.is_public));

drop policy if exists "Members can edit their own comments" on public.profile_post_comments;
create policy "Members can edit their own comments"
on public.profile_post_comments for update to authenticated
using (user_id=(select auth.uid())) with check (user_id=(select auth.uid()) and char_length(trim(body)) between 1 and 1000);

drop policy if exists "Members can delete their own comments" on public.profile_post_comments;
create policy "Members can delete their own comments"
on public.profile_post_comments for delete to authenticated
using (user_id=(select auth.uid()));

-- The public directory exposes only published profile fields. Contact details
-- are included only when the profile owner explicitly enabled share_contacts.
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

revoke all on public.profiles from anon;
revoke all on public.profile_contacts from anon;
grant select, insert, update on table public.profiles to authenticated;
grant select (id, display_name, age, area, photo_url, interests, is_public, created_at, updated_at),
      insert (id, display_name, age, area, photo_url, interests, is_public),
      update (display_name, age, area, photo_url, interests, is_public),
      delete on public.profiles to authenticated;
grant select, insert, update, delete on public.profile_contacts to authenticated;
grant select on public.profile_posts to anon, authenticated;
grant insert, update, delete on public.profile_posts to authenticated;
grant select on public.profile_post_reactions, public.profile_post_comments to anon, authenticated;
grant insert, update, delete on public.profile_post_reactions, public.profile_post_comments to authenticated;
grant select on public.member_directory to anon, authenticated;

comment on table public.profiles is 'CLUFF member profile fields. Account credentials are managed by Supabase Auth.';
comment on table public.profile_contacts is 'Private contact settings; directory view only reveals contacts after explicit consent.';
comment on table public.profile_posts is 'Public profile photos, writable only by the owning member.';
comment on table public.profile_post_reactions is 'Emoji reactions on public member posts.';
comment on table public.profile_post_comments is 'Comments on public member posts, controlled by their authors.';
comment on view public.member_directory is 'Safe public directory view for published profiles.';

-- Public profile photos. Each signed-in member can manage only their own folder.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'cluff-profile-photos',
  'cluff-profile-photos',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Members upload their own CLUFF photos" on storage.objects;
create policy "Members upload their own CLUFF photos"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'cluff-profile-photos'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

drop policy if exists "Members update their own CLUFF photos" on storage.objects;
create policy "Members update their own CLUFF photos"
on storage.objects for update to authenticated
using (
  bucket_id = 'cluff-profile-photos'
  and (storage.foldername(name))[1] = (select auth.uid())::text
)
with check (
  bucket_id = 'cluff-profile-photos'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

drop policy if exists "Members delete their own CLUFF photos" on storage.objects;
create policy "Members delete their own CLUFF photos"
on storage.objects for delete to authenticated
using (
  bucket_id = 'cluff-profile-photos'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);
