create table profiles(user_id uuid primary key default auth.uid() references auth.users on delete cascade, data jsonb not null default '{}');
create table days(user_id uuid default auth.uid() references auth.users on delete cascade, date date, data jsonb not null default '{}', primary key(user_id,date));
alter table profiles enable row level security;
alter table days enable row level security;
create policy own on profiles for all using(auth.uid()=user_id) with check(auth.uid()=user_id);
create policy own on days for all using(auth.uid()=user_id) with check(auth.uid()=user_id);
insert into storage.buckets(id,name,public) values('photos','photos',false);
create policy own_photos on storage.objects for all to authenticated
using(bucket_id='photos' and (storage.foldername(name))[1]=auth.uid()::text)
with check(bucket_id='photos' and (storage.foldername(name))[1]=auth.uid()::text);
