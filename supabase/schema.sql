-- ABUBAKR.DEV — Supabase schema
-- Run this entire file in the Supabase SQL Editor.
-- This schema intentionally contains no phone-number field and no public admin signup.

create extension if not exists pgcrypto;

create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public, auth
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  name text not null default 'Abubakr Odilov',
  title text not null default 'Software Developer & AI Enthusiast',
  bio text not null default 'I’m interested in building thoughtful digital experiences through programming, artificial intelligence and web development — and exploring how technology can meet creativity.',
  location text,
  avatar_url text,
  availability_label text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique,
  short_description text,
  description text,
  category text,
  image_url text,
  gallery text[] not null default '{}',
  technologies text[] not null default '{}',
  github_url text,
  live_url text,
  project_date date,
  featured boolean not null default false,
  is_public boolean not null default false,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text,
  description text,
  icon text,
  level text,
  years numeric(4,1),
  is_public boolean not null default false,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.experiences (
  id uuid primary key default gen_random_uuid(),
  company text not null,
  role text not null,
  description text,
  start_date date,
  end_date date,
  is_current boolean not null default false,
  technologies text[] not null default '{}',
  achievements text[] not null default '{}',
  is_public boolean not null default false,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.education (
  id uuid primary key default gen_random_uuid(),
  institution text not null,
  program text not null,
  description text,
  start_date date,
  end_date date,
  status text,
  achievements text[] not null default '{}',
  is_public boolean not null default false,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.achievements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  date date,
  category text,
  image_url text,
  link text,
  is_public boolean not null default false,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.creative_works (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  category text,
  image_url text,
  link text,
  is_public boolean not null default false,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.social_links (
  id uuid primary key default gen_random_uuid(),
  platform text not null,
  label text not null,
  url text not null,
  icon text,
  is_public boolean not null default true,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.site_settings (
  id uuid primary key default gen_random_uuid(),
  site_title text not null default 'Abubakr Odilov — Software Developer & AI Enthusiast',
  site_description text not null default 'Personal portfolio of Abubakr Odilov, focused on programming, artificial intelligence, web development and creative digital work.',
  canonical_url text,
  og_image_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  subject text not null,
  message text not null,
  status text not null default 'unread' check (status in ('read', 'unread')),
  created_at timestamptz not null default now()
);

-- Keep updated_at consistent for edited content.
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end;
$$;

do $$
declare t text;
begin
  foreach t in array array['profiles','projects','skills','experiences','education','achievements','creative_works','social_links','site_settings'] loop
    execute format('drop trigger if exists set_updated_at on public.%I', t);
    execute format('create trigger set_updated_at before update on public.%I for each row execute function public.set_updated_at()', t);
  end loop;
end $$;

-- Safe public defaults. These rows contain no private contact details.
insert into public.profiles (name, title, bio)
select 'Abubakr Odilov', 'Software Developer & AI Enthusiast', 'I’m interested in building thoughtful digital experiences through programming, artificial intelligence and web development — and exploring how technology can meet creativity.'
where not exists (select 1 from public.profiles);

insert into public.social_links (platform, label, url, icon, display_order)
select 'Telegram', '@ReymonJJK', 'https://t.me/ReymonJJK', 'telegram', 1
where not exists (select 1 from public.social_links where platform = 'Telegram');
insert into public.social_links (platform, label, url, icon, display_order)
select 'Instagram', '@goldenzt_', 'https://instagram.com/goldenzt_', 'instagram', 2
where not exists (select 1 from public.social_links where platform = 'Instagram');
insert into public.social_links (platform, label, url, icon, display_order)
select 'GitHub', 'GitHub', 'https://github.com/odilovabubakr34-ship-it', 'github', 3
where not exists (select 1 from public.social_links where platform = 'GitHub');

insert into public.site_settings (site_title, site_description)
select 'Abubakr Odilov — Software Developer & AI Enthusiast', 'Personal portfolio of Abubakr Odilov, focused on programming, artificial intelligence, web development and creative digital work.'
where not exists (select 1 from public.site_settings);

-- Enable RLS on every application table.
alter table public.admins enable row level security;
alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.skills enable row level security;
alter table public.experiences enable row level security;
alter table public.education enable row level security;
alter table public.achievements enable row level security;
alter table public.creative_works enable row level security;
alter table public.social_links enable row level security;
alter table public.site_settings enable row level security;
alter table public.contact_messages enable row level security;

-- Drop policies with these names first, so re-running this script is safe.
do $$ declare p record; begin
  for p in select schemaname, tablename, policyname from pg_policies where schemaname = 'public' loop
    if p.policyname like 'portfolio_%' then execute format('drop policy if exists %I on %I.%I', p.policyname, p.schemaname, p.tablename); end if;
  end loop;
end $$;

create policy portfolio_admin_read_self on public.admins for select to authenticated using (user_id = auth.uid());
create policy portfolio_public_read_profile on public.profiles for select to anon, authenticated using (true);
create policy portfolio_admin_manage_profile on public.profiles for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy portfolio_public_read_projects on public.projects for select to anon, authenticated using (is_public = true);
create policy portfolio_admin_manage_projects on public.projects for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy portfolio_public_read_skills on public.skills for select to anon, authenticated using (is_public = true);
create policy portfolio_admin_manage_skills on public.skills for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy portfolio_public_read_experiences on public.experiences for select to anon, authenticated using (is_public = true);
create policy portfolio_admin_manage_experiences on public.experiences for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy portfolio_public_read_education on public.education for select to anon, authenticated using (is_public = true);
create policy portfolio_admin_manage_education on public.education for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy portfolio_public_read_achievements on public.achievements for select to anon, authenticated using (is_public = true);
create policy portfolio_admin_manage_achievements on public.achievements for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy portfolio_public_read_creative on public.creative_works for select to anon, authenticated using (is_public = true);
create policy portfolio_admin_manage_creative on public.creative_works for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy portfolio_public_read_social on public.social_links for select to anon, authenticated using (is_public = true);
create policy portfolio_admin_manage_social on public.social_links for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy portfolio_public_read_settings on public.site_settings for select to anon, authenticated using (true);
create policy portfolio_admin_manage_settings on public.site_settings for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Public can submit messages, but cannot read or alter any message.
create policy portfolio_public_insert_contact on public.contact_messages for insert to anon, authenticated with check (status = 'unread');
create policy portfolio_admin_manage_contact on public.contact_messages for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Grant only the table privileges needed by the public visitor.
grant usage on schema public to anon, authenticated;
grant select on public.profiles, public.projects, public.skills, public.experiences, public.education, public.achievements, public.creative_works, public.social_links, public.site_settings to anon, authenticated;
grant insert (name, email, subject, message) on public.contact_messages to anon, authenticated;
grant select, insert, update, delete on public.admins, public.profiles, public.projects, public.skills, public.experiences, public.education, public.achievements, public.creative_works, public.social_links, public.site_settings, public.contact_messages to authenticated;
grant usage, select on all sequences in schema public to authenticated;

-- Public media bucket. Upload/update/delete are admin-only; public read is deliberate for portfolio images.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('portfolio-media', 'portfolio-media', true, 5242880, array['image/jpeg','image/png','image/webp','image/avif'])
on conflict (id) do update set public = true, file_size_limit = 5242880, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "portfolio_public_media_read" on storage.objects;
drop policy if exists "portfolio_admin_media_insert" on storage.objects;
drop policy if exists "portfolio_admin_media_update" on storage.objects;
drop policy if exists "portfolio_admin_media_delete" on storage.objects;
create policy "portfolio_public_media_read" on storage.objects for select to anon, authenticated using (bucket_id = 'portfolio-media');
create policy "portfolio_admin_media_insert" on storage.objects for insert to authenticated with check (bucket_id = 'portfolio-media' and public.is_admin());
create policy "portfolio_admin_media_update" on storage.objects for update to authenticated using (bucket_id = 'portfolio-media' and public.is_admin()) with check (bucket_id = 'portfolio-media' and public.is_admin());
create policy "portfolio_admin_media_delete" on storage.objects for delete to authenticated using (bucket_id = 'portfolio-media' and public.is_admin());
