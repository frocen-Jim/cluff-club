-- CLUFF social profile interactions. Apply after cluff_profile_experience_migration.sql.

alter table public.profile_posts
  add column if not exists updated_at timestamptz not null default now();

create table if not exists public.profile_post_reactions (
  post_id uuid not null references public.profile_posts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  reaction text not null default 'like'
    check (reaction in ('like', 'love', 'laugh', 'wow', 'sad', 'angry')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

create index if not exists profile_post_reactions_post_idx
  on public.profile_post_reactions(post_id);

create table if not exists public.profile_post_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.profile_posts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  body text not null check (char_length(trim(body)) between 1 and 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists profile_post_comments_post_created_idx
  on public.profile_post_comments(post_id, created_at asc);

alter table public.profile_posts enable row level security;
alter table public.profile_post_reactions enable row level security;
alter table public.profile_post_comments enable row level security;

drop policy if exists "Owners can update their member photos" on public.profile_posts;
create policy "Owners can update their member photos"
on public.profile_posts for update to authenticated
using ((select auth.uid()) = profile_id)
with check ((select auth.uid()) = profile_id);

drop policy if exists "Public can read reactions on published posts" on public.profile_post_reactions;
create policy "Public can read reactions on published posts"
on public.profile_post_reactions for select to anon, authenticated
using (
  exists (
    select 1 from public.profile_posts p
    where p.id = post_id and (p.is_public or p.profile_id = (select auth.uid()))
  )
  or user_id = (select auth.uid())
);

drop policy if exists "Members can add their own post reactions" on public.profile_post_reactions;
create policy "Members can add their own post reactions"
on public.profile_post_reactions for insert to authenticated
with check (
  user_id = (select auth.uid())
  and exists (select 1 from public.profile_posts p where p.id = post_id and p.is_public)
);

drop policy if exists "Members can update their own post reactions" on public.profile_post_reactions;
create policy "Members can update their own post reactions"
on public.profile_post_reactions for update to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

drop policy if exists "Members can remove their own post reactions" on public.profile_post_reactions;
create policy "Members can remove their own post reactions"
on public.profile_post_reactions for delete to authenticated
using (user_id = (select auth.uid()));

drop policy if exists "Public can read comments on published posts" on public.profile_post_comments;
create policy "Public can read comments on published posts"
on public.profile_post_comments for select to anon, authenticated
using (
  exists (
    select 1 from public.profile_posts p
    where p.id = post_id and (p.is_public or p.profile_id = (select auth.uid()))
  )
  or user_id = (select auth.uid())
);

drop policy if exists "Members can comment on published posts" on public.profile_post_comments;
create policy "Members can comment on published posts"
on public.profile_post_comments for insert to authenticated
with check (
  user_id = (select auth.uid())
  and char_length(trim(body)) between 1 and 1000
  and exists (select 1 from public.profile_posts p where p.id = post_id and p.is_public)
);

drop policy if exists "Members can edit their own comments" on public.profile_post_comments;
create policy "Members can edit their own comments"
on public.profile_post_comments for update to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()) and char_length(trim(body)) between 1 and 1000);

drop policy if exists "Members can delete their own comments" on public.profile_post_comments;
create policy "Members can delete their own comments"
on public.profile_post_comments for delete to authenticated
using (user_id = (select auth.uid()));

grant select, insert, update, delete on public.profile_posts to authenticated;
grant select on public.profile_posts to anon;
grant select on public.profile_post_reactions, public.profile_post_comments to anon, authenticated;
grant insert, update, delete on public.profile_post_reactions to authenticated;
grant insert, update, delete on public.profile_post_comments to authenticated;

comment on table public.profile_post_reactions is 'One emoji reaction per signed-in CLUFF member per public profile post.';
comment on table public.profile_post_comments is 'Comments on public CLUFF profile posts; each member controls their own comments.';
