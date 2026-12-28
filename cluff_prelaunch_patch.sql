begin;
update storage.buckets set file_size_limit=52428800 where id='cluff-profile-photos';
create or replace function public.cluff_hub_video_submit(p_path text,p_kind text,p_caption text,p_duration numeric,p_width int,p_height int) returns uuid language plpgsql security definer set search_path='' as $$
declare uid uuid:=public.cluff_hub_require_member(); rank text; max_sec int; max_short int; rid uuid;
begin
 select case when boost_until>now() then coalesce(promotion_tier,'boost') else 'free' end into rank from public.profiles where id=uid for update;
 max_sec:=case rank when 'elite' then 900 when 'premium' then 600 when 'plus' then 300 when 'boost' then 180 else 60 end;
 max_short:=2160;
 if p_width is null or p_height is null or p_duration is null or p_duration::text in ('NaN','Infinity','-Infinity') or p_duration<=0 or p_duration>max_sec or least(p_width,p_height)>max_short or greatest(p_width,p_height)>3840 or p_width<1 or p_height<1 then raise exception 'VIDEO_LIMIT'; end if;
 if p_kind is null or p_kind not in ('reel','video') or (p_kind='reel' and p_height<=p_width) then raise exception 'INVALID_VIDEO'; end if;
 if p_path is null or split_part(p_path,'/',1)<>uid::text or not exists(select 1 from storage.objects where bucket_id='cluff-beta-videos' and name=p_path) then raise exception 'FILE_NOT_FOUND'; end if;
 if (select count(*) from public.cluff_hub_videos where profile_id=uid and status='pending')>=3 then raise exception 'PENDING_LIMIT'; end if;
 insert into public.cluff_hub_videos(profile_id,storage_path,kind,caption,duration_seconds,width,height) values(uid,p_path,p_kind,coalesce(p_caption,''),p_duration,p_width,p_height) returning id into rid;
 return rid;
end $$;
drop policy if exists "Owners can add their member photos" on public.profile_posts;
create policy "Owners can add their member photos" on public.profile_posts for insert to authenticated
with check (profile_id = (select auth.uid()) and exists (select 1 from public.profiles m where m.id = (select auth.uid()) and m.is_public));
drop policy if exists "Owners can update their member photos" on public.profile_posts;
create policy "Owners can update their member photos" on public.profile_posts for update to authenticated
using (profile_id = (select auth.uid()))
with check (profile_id = (select auth.uid()) and exists (select 1 from public.profiles m where m.id = (select auth.uid()) and m.is_public));
commit;
notify pgrst,'reload schema';
