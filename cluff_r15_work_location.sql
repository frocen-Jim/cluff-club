begin;
alter table public.cluff_creator_drafts
 add column if not exists work_country text not null default '' check(work_country in ('','TH','LA')),
 add column if not exists work_city text not null default '' check(char_length(work_city)<=120),
 add column if not exists work_district text not null default '' check(char_length(work_district)<=120),
 add column if not exists work_area text not null default '' check(char_length(work_area)<=120),
 add column if not exists work_travel boolean not null default false;
grant insert(work_country,work_city,work_district,work_area,work_travel), update(work_country,work_city,work_district,work_area,work_travel) on public.cluff_creator_drafts to authenticated;
commit;
