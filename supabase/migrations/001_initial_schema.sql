-- Collabo Marketplace — Initial Postgres Schema & Row-Level Security (RLS)
-- Launch market: UAE/GCC (AED default)

create extension if not exists "pgcrypto";

-- 1. Users
create table if not exists public.users (
  id text primary key,
  auth_uid uuid unique references auth.users(id) on delete set null,
  role text not null check (role in ('creator', 'brand')),
  name text not null,
  avatar_url text,
  location text not null default 'Dubai',
  languages text[] not null default array['en'],
  created_at timestamptz not null default now()
);

-- 2. Creator Profiles
create table if not exists public.creator_profiles (
  user_id text primary key references public.users(id) on delete cascade,
  bio text not null default '',
  niches text[] not null default array[]::text[],
  platforms jsonb not null default '[]'::jsonb,
  followers integer not null default 0,
  engagement_rate numeric(5,2) not null default 0,
  audience_locations jsonb not null default '{}'::jsonb,
  verified_stats boolean not null default false,
  permit_number text,
  permit_verified boolean not null default false,
  starting_price integer not null default 500
);

-- 3. Brand Profiles
create table if not exists public.brand_profiles (
  user_id text primary key references public.users(id) on delete cascade,
  company_name text not null,
  industry text not null,
  website text,
  logo_url text
);

-- 4. Portfolio Items
create table if not exists public.portfolio_items (
  id text primary key,
  creator_id text not null references public.users(id) on delete cascade,
  media_url text not null,
  type text not null check (type in ('photo', 'video')),
  title text not null,
  tags text[] not null default array[]::text[],
  sort_order integer not null default 0
);

-- 5. Packages
create table if not exists public.packages (
  id text primary key,
  creator_id text not null references public.users(id) on delete cascade,
  title text not null,
  deliverables text not null,
  price integer not null,
  turnaround_days integer not null default 5
);

-- 6. Jobs
create table if not exists public.jobs (
  id text primary key,
  brand_id text not null references public.users(id) on delete cascade,
  title text not null,
  description text not null default '',
  niche text not null,
  deliverables text not null,
  budget_min integer not null,
  budget_max integer not null,
  deadline date,
  location text not null default 'Dubai',
  language text not null default 'en',
  status text not null default 'open' check (status in ('open', 'in_progress', 'closed')),
  created_at timestamptz not null default now()
);

-- 7. Applications
create table if not exists public.applications (
  id text primary key,
  job_id text not null references public.jobs(id) on delete cascade,
  creator_id text not null references public.users(id) on delete cascade,
  pitch text not null,
  proposed_price integer not null,
  status text not null default 'pending' check (status in ('pending', 'shortlisted', 'accepted', 'declined')),
  created_at timestamptz not null default now()
);

-- 8. Conversations
create table if not exists public.conversations (
  id text primary key,
  brand_id text not null references public.users(id) on delete cascade,
  creator_id text not null references public.users(id) on delete cascade,
  job_id text references public.jobs(id) on delete set null,
  created_at timestamptz not null default now()
);

-- 9. Offers
create table if not exists public.offers (
  id text primary key,
  conversation_id text not null references public.conversations(id) on delete cascade,
  from_user text not null references public.users(id) on delete cascade,
  price integer not null,
  deliverables text not null,
  deadline date,
  usage_rights text not null default 'organic_only' check (usage_rights in ('organic_only', 'paid_ads_30d', 'paid_ads_90d', 'perpetual')),
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined', 'countered')),
  parent_offer_id text references public.offers(id) on delete set null,
  created_at timestamptz not null default now()
);

-- 10. Messages
create table if not exists public.messages (
  id text primary key,
  conversation_id text not null references public.conversations(id) on delete cascade,
  sender_id text not null,
  type text not null default 'text' check (type in ('text', 'offer', 'counter_offer', 'system')),
  body text not null,
  offer_id text references public.offers(id) on delete set null,
  created_at timestamptz not null default now()
);

-- 11. Deals
create table if not exists public.deals (
  id text primary key,
  offer_id text references public.offers(id) on delete set null,
  brand_id text not null references public.users(id) on delete cascade,
  creator_id text not null references public.users(id) on delete cascade,
  amount integer not null,
  status text not null default 'agreed' check (status in ('agreed', 'funded', 'in_progress', 'delivered', 'revision_requested', 'approved', 'paid', 'cancelled')),
  escrow_state text not null default 'none' check (escrow_state in ('none', 'held', 'released', 'refunded')),
  stripe_payment_intent_id text,
  funded_at timestamptz,
  delivered_at timestamptz,
  auto_release_at timestamptz,
  created_at timestamptz not null default now()
);

-- 12. Deliverables
create table if not exists public.deliverables (
  id text primary key,
  deal_id text not null references public.deals(id) on delete cascade,
  file_url text not null,
  note text not null default '',
  version integer not null default 1,
  created_at timestamptz not null default now()
);

-- 13. Reviews
create table if not exists public.reviews (
  id text primary key,
  deal_id text references public.deals(id) on delete set null,
  from_user text not null references public.users(id) on delete cascade,
  to_user text not null references public.users(id) on delete cascade,
  rating integer not null check (rating between 1 and 5),
  comment text not null default '',
  created_at timestamptz not null default now()
);

-- 14. Notifications
create table if not exists public.notifications (
  id text primary key,
  user_id text not null references public.users(id) on delete cascade,
  type text not null,
  title text not null,
  body text not null,
  deal_id text references public.deals(id) on delete set null,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

-- Helper function to map auth.uid() -> public.users.id
create or replace function public.current_app_user_id()
returns text language sql stable security definer as $$
  select id from public.users where auth_uid = auth.uid() limit 1;
$$;

-- Enable Row-Level Security on all tables
alter table public.users enable row level security;
alter table public.creator_profiles enable row level security;
alter table public.brand_profiles enable row level security;
alter table public.portfolio_items enable row level security;
alter table public.packages enable row level security;
alter table public.jobs enable row level security;
alter table public.applications enable row level security;
alter table public.conversations enable row level security;
alter table public.offers enable row level security;
alter table public.messages enable row level security;
alter table public.deals enable row level security;
alter table public.deliverables enable row level security;
alter table public.reviews enable row level security;
alter table public.notifications enable row level security;

-- Public directory read policies (profiles, portfolio, packages, open jobs, reviews)
create policy "Public read users" on public.users for select using (true);
create policy "Users update self" on public.users for update using (auth_uid = auth.uid());

create policy "Public read creator_profiles" on public.creator_profiles for select using (true);
create policy "Creators update own profile" on public.creator_profiles for all using (user_id = public.current_app_user_id());

create policy "Public read brand_profiles" on public.brand_profiles for select using (true);
create policy "Brands update own profile" on public.brand_profiles for all using (user_id = public.current_app_user_id());

create policy "Public read portfolio" on public.portfolio_items for select using (true);
create policy "Creators manage own portfolio" on public.portfolio_items for all using (creator_id = public.current_app_user_id());

create policy "Public read packages" on public.packages for select using (true);
create policy "Creators manage own packages" on public.packages for all using (creator_id = public.current_app_user_id());

create policy "Public read jobs" on public.jobs for select using (true);
create policy "Brands manage own jobs" on public.jobs for all using (brand_id = public.current_app_user_id());

create policy "Public read reviews" on public.reviews for select using (true);
create policy "Participants create reviews" on public.reviews for insert with check (from_user = public.current_app_user_id());

-- Strictly private policies: applications, conversations, messages, offers, deals, deliverables, notifications
create policy "Participants view applications" on public.applications for select using (
  creator_id = public.current_app_user_id()
  or exists (select 1 from public.jobs j where j.id = applications.job_id and j.brand_id = public.current_app_user_id())
);
create policy "Creators insert applications" on public.applications for insert with check (creator_id = public.current_app_user_id());

create policy "Participants view conversations" on public.conversations for select using (
  brand_id = public.current_app_user_id() or creator_id = public.current_app_user_id()
);
create policy "Participants create conversations" on public.conversations for insert with check (
  brand_id = public.current_app_user_id() or creator_id = public.current_app_user_id()
);

create policy "Participants view messages" on public.messages for select using (
  exists (
    select 1 from public.conversations c
    where c.id = messages.conversation_id
      and (c.brand_id = public.current_app_user_id() or c.creator_id = public.current_app_user_id())
  )
);
create policy "Participants send messages" on public.messages for insert with check (
  exists (
    select 1 from public.conversations c
    where c.id = messages.conversation_id
      and (c.brand_id = public.current_app_user_id() or c.creator_id = public.current_app_user_id())
  )
);

create policy "Participants view offers" on public.offers for select using (
  exists (
    select 1 from public.conversations c
    where c.id = offers.conversation_id
      and (c.brand_id = public.current_app_user_id() or c.creator_id = public.current_app_user_id())
  )
);
create policy "Participants manage offers" on public.offers for all using (
  exists (
    select 1 from public.conversations c
    where c.id = offers.conversation_id
      and (c.brand_id = public.current_app_user_id() or c.creator_id = public.current_app_user_id())
  )
);

create policy "Participants view deals" on public.deals for select using (
  brand_id = public.current_app_user_id() or creator_id = public.current_app_user_id()
);
create policy "Participants update deals" on public.deals for update using (
  brand_id = public.current_app_user_id() or creator_id = public.current_app_user_id()
);

create policy "Participants view deliverables" on public.deliverables for select using (
  exists (
    select 1 from public.deals d
    where d.id = deliverables.deal_id
      and (d.brand_id = public.current_app_user_id() or d.creator_id = public.current_app_user_id())
  )
);
create policy "Creators upload deliverables" on public.deliverables for insert with check (
  exists (
    select 1 from public.deals d
    where d.id = deliverables.deal_id and d.creator_id = public.current_app_user_id()
  )
);

create policy "Users view own notifications" on public.notifications for select using (user_id = public.current_app_user_id());
create policy "Users update own notifications" on public.notifications for update using (user_id = public.current_app_user_id());
