-- Collabo v2: Influencer -> Creator (production talent) marketplace model

-- 1. Expand user roles to influencer | brand | creator
alter table public.users drop constraint if exists users_role_check;
alter table public.users add constraint users_role_check check (role in ('influencer', 'brand', 'creator'));

-- 2. Influencer profiles (audience metrics + UAE Advertiser Permit live here)
create table if not exists public.influencer_profiles (
  user_id text primary key references public.users(id) on delete cascade,
  bio text not null default '',
  niches text[] not null default '{}',
  platforms jsonb not null default '[]'::jsonb,
  followers integer not null default 0,
  engagement_rate numeric(5,2) not null default 0,
  audience_locations jsonb not null default '{}'::jsonb,
  verified_stats boolean not null default false,
  permit_number text,
  permit_verified boolean not null default false
);

-- 3. Production creator profiles (services, gear, tier, ID/portfolio verification)
alter table public.creator_profiles
  add column if not exists creator_type text check (creator_type in ('videographer','photographer','editor','ugc','designer','writer')),
  add column if not exists styles text[] not null default '{}',
  add column if not exists travels_to text[] not null default '{}',
  add column if not exists gear text not null default '',
  add column if not exists tier text check (tier in ('new','rising','pro')) default 'rising',
  add column if not exists rating numeric(3,2) not null default 0,
  add column if not exists deals_done integer not null default 0,
  add column if not exists response_time text not null default '~1 hr',
  add column if not exists id_verified boolean not null default false,
  add column if not exists portfolio_verified boolean not null default false,
  add column if not exists day_rate integer not null default 2000;

-- 4. Services table (replaces packages)
create table if not exists public.services (
  id text primary key,
  creator_id text not null references public.users(id) on delete cascade,
  title text not null,
  type text not null,
  unit text not null check (unit in ('per_hour','per_reel','per_edit','per_video','per_design','per_script','half_day','day')),
  price integer not null,
  turnaround_days integer not null default 3,
  includes text[] not null default '{}'
);

-- 5. Briefs (replaces jobs; posted by influencer or brand)
create table if not exists public.briefs (
  id text primary key,
  hirer_id text not null references public.users(id) on delete cascade,
  hirer_role text not null check (hirer_role in ('influencer','brand')),
  title text not null,
  description text not null default '',
  creator_type text not null,
  style text not null,
  deliverables text not null,
  shoot_date text not null default 'Flexible',
  location text not null default 'Dubai',
  remote boolean not null default false,
  budget_min integer not null,
  budget_max integer not null,
  deadline_days integer not null default 7,
  usage text not null default 'organic' check (usage in ('organic','paid_ads')),
  language text not null default 'ar/en',
  status text not null default 'open',
  created_at timestamptz not null default now()
);

alter table public.influencer_profiles enable row level security;
alter table public.services enable row level security;
alter table public.briefs enable row level security;

create policy "influencer_profiles_public_read" on public.influencer_profiles for select using (true);
create policy "services_public_read" on public.services for select using (true);
create policy "briefs_public_read" on public.briefs for select using (true);
