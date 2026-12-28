-- CLUFF community feed. Run after the existing base profile/photo setup.
-- Existing photos, captions, reactions and comments are preserved.
begin;
alter table public.profile_posts
  add column if not exists updated_at timestamptz not null default now();
alter table public.profile_posts alter column photo_url drop not null;
alter table public.profile_posts drop constraint if exists profile_posts_caption_check;
alter table public.profile_posts drop constraint if exists profile_posts_content_check;
alter table public.profile_posts add constraint profile_posts_content_check
  check (char_length(caption) <= 2000
    and (photo_url is not null or char_length(btrim(caption)) between 1 and 2000));

create index if not exists profile_posts_public_created_idx
  on public.profile_posts(created_at desc, id desc) where is_public;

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
  body text not null check (char_length(btrim(body)) between 1 and 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists profile_post_comments_post_created_idx
  on public.profile_post_comments(post_id,created_at asc);
alter table public.profile_posts enable row level security;
alter table public.profile_post_reactions enable row level security;
alter table public.profile_post_comments enable row level security;

-- Only posts by published profiles are visible to other visitors.
drop policy if exists "Public can read published member photos" on public.profile_posts;
create policy "Public can read published member photos"
on public.profile_posts for select to anon, authenticated
using (profile_id = (select auth.uid()) or
  (is_public and exists (select 1 from public.profiles p
    where p.id = profile_id and p.is_public)));

drop policy if exists "Owners can add their member photos" on public.profile_posts;
create policy "Owners can add their member photos"
on public.profile_posts for insert to authenticated
with check (profile_id = (select auth.uid()) and exists (select 1 from public.profiles m where m.id = (select auth.uid()) and m.is_public));
drop policy if exists "Owners can update their member photos" on public.profile_posts;
create policy "Owners can update their member photos"
on public.profile_posts for update to authenticated
using (profile_id = (select auth.uid()))
with check (profile_id = (select auth.uid()) and exists (select 1 from public.profiles m where m.id = (select auth.uid()) and m.is_public));
drop policy if exists "Owners can delete their member photos" on public.profile_posts;
create policy "Owners can delete their member photos"
on public.profile_posts for delete to authenticated
using (profile_id = (select auth.uid()));

drop policy if exists "Public can read reactions on published posts" on public.profile_post_reactions;
create policy "Public can read reactions on published posts"
on public.profile_post_reactions for select to anon, authenticated
using (exists (select 1 from public.profile_posts p where p.id=post_id and p.is_public)
  or user_id=(select auth.uid()));
drop policy if exists "Public can read comments on published posts" on public.profile_post_comments;
create policy "Public can read comments on published posts"
on public.profile_post_comments for select to anon, authenticated
using (exists (select 1 from public.profile_posts p where p.id=post_id and p.is_public)
  or user_id=(select auth.uid()));

-- Ensure new reactions and comments come from signed-in published members.
drop policy if exists "Members can add their own post reactions" on public.profile_post_reactions;
create policy "Members can add their own post reactions"
on public.profile_post_reactions for insert to authenticated
with check (user_id = (select auth.uid())
  and exists (select 1 from public.profiles m where m.id = (select auth.uid()) and m.is_public)
  and exists (select 1 from public.profile_posts p where p.id = post_id and p.is_public));

drop policy if exists "Members can update their own post reactions" on public.profile_post_reactions;
create policy "Members can update their own post reactions"
on public.profile_post_reactions for update to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid())
  and exists (select 1 from public.profiles m where m.id = (select auth.uid()) and m.is_public)
  and exists (select 1 from public.profile_posts p where p.id = post_id and p.is_public));

drop policy if exists "Members can comment on published posts" on public.profile_post_comments;
create policy "Members can comment on published posts"
on public.profile_post_comments for insert to authenticated
with check (user_id = (select auth.uid())
  and exists (select 1 from public.profiles m where m.id = (select auth.uid()) and m.is_public)
  and exists (select 1 from public.profile_posts p where p.id = post_id and p.is_public)
  and char_length(btrim(body)) between 1 and 1000);

drop policy if exists "Members can edit their own comments" on public.profile_post_comments;
create policy "Members can edit their own comments"
on public.profile_post_comments for update to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid())
  and exists (select 1 from public.profile_posts p where p.id = post_id and p.is_public)
  and char_length(btrim(body)) between 1 and 1000);

drop policy if exists "Members can remove their own post reactions" on public.profile_post_reactions;
create policy "Members can remove their own post reactions"
on public.profile_post_reactions for delete to authenticated
using (user_id=(select auth.uid()));
drop policy if exists "Members can delete their own comments" on public.profile_post_comments;
create policy "Members can delete their own comments"
on public.profile_post_comments for delete to authenticated
using (user_id=(select auth.uid()));

grant select on public.profile_posts,public.profile_post_reactions,public.profile_post_comments to anon,authenticated;
grant insert,update,delete on public.profile_posts,public.profile_post_reactions,public.profile_post_comments to authenticated;

commit;
