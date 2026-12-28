-- Run once in the Supabase SQL Editor to enable profile photo uploads.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'cluff-profile-photos',
  'cluff-profile-photos',
  true,
  52428800,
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
