-- Supabase Schema for Bhavin Real Estate CMS
-- Run this in Supabase SQL Editor when switching from localStorage preview mode to live Supabase backend.

create extension if not exists "pgcrypto";

-- 1. Properties Table
create table if not exists public.properties (
  id text primary key,
  title text not null,
  category text not null check (category in ('1bhk', '2bhk', '3bhk', '4bhk')),
  location text not null,
  bhk text not null,
  carpet text not null,
  deposit text not null default '3 months',
  furnishing text not null check (furnishing in ('Furnished', 'Semi-Furnished', 'Bare Shell', 'Unfurnished')),
  availability text not null default 'Available Now',
  tenant_notes text default '',
  rent numeric not null default 0,
  rent_band text,
  image text default '',
  gallery jsonb default '[]'::jsonb,
  video_url text,
  videos jsonb default '[]'::jsonb,
  highlights jsonb default '[]'::jsonb,
  tenant_preferences jsonb default '[]'::jsonb,
  furniture_inclusions jsonb default '[]'::jsonb,
  tags jsonb default '[]'::jsonb,
  show_in_hero boolean not null default false,
  signature_address boolean not null default false,
  private_pocket boolean not null default false,
  sort_order integer not null default 100,
  featured boolean not null default false,
  published boolean not null default true,
  updated_at timestamptz not null default now()
);

-- 2. Walkthrough Reels Table
create table if not exists public.reels (
  id text primary key,
  property_id text references public.properties(id) on delete set null,
  title text not null,
  location text not null,
  duration text not null default '0:30',
  bhk text not null default '3 BHK',
  rent_override text,
  image text default '',
  cover_image text,
  video_url text,
  sort_order integer not null default 100,
  created_at timestamptz not null default now()
);

-- 3. Micro-Markets Table
create table if not exists public.micro_markets (
  match text primary key,
  label text not null,
  tagline text not null,
  towers text not null,
  fallback_range text not null,
  image text default '',
  landmarks jsonb default '[]'::jsonb,
  proximity jsonb default '{}'::jsonb,
  sort_order integer not null default 100
);

-- 4. Journal Articles Table
create table if not exists public.journal_posts (
  id text primary key,
  title text not null,
  slug text not null unique,
  excerpt text not null,
  cover_image text default '',
  date text not null,
  author text not null default 'Bhavin Thakkar',
  author_role text not null default 'Principal Advisor',
  category text not null default 'Market Insights',
  read_time text not null default '5 min read',
  meta_title text,
  meta_description text,
  content text not null,
  published boolean not null default true,
  updated_at timestamptz not null default now()
);

-- 5. Global Site Settings (single row id = 'default')
create table if not exists public.site_settings (
  id text primary key default 'default',
  payload jsonb not null,
  updated_at timestamptz not null default now()
);

-- 6. Testimonials & Recently Leased Closings
create table if not exists public.testimonials (
  id text primary key,
  quote text not null,
  author text not null,
  role text not null,
  sort_order integer not null default 100
);

create table if not exists public.closed_mandates (
  id text primary key,
  enclave text not null,
  config text not null,
  rent text not null,
  outcome text not null,
  sort_order integer not null default 100
);

-- 7. Leads & Inquiries CRM
create table if not exists public.leads (
  id text primary key,
  created_at timestamptz not null default now(),
  name text not null,
  phone text not null,
  email text default '',
  location text default '',
  config text default '',
  budget text default '',
  message text default '',
  source text not null default 'Website',
  lead_type text not null default 'Curated Shortlist',
  internal_notes text default '',
  status text not null default 'New' check (status in ('New', 'Contacted', 'Visit Done', 'Follow-up', 'Closed')),
  property_id text references public.properties(id) on delete set null
);

-- Enable Row Level Security (RLS)
alter table public.properties enable row level security;
alter table public.reels enable row level security;
alter table public.micro_markets enable row level security;
alter table public.journal_posts enable row level security;
alter table public.site_settings enable row level security;
alter table public.testimonials enable row level security;
alter table public.closed_mandates enable row level security;
alter table public.leads enable row level security;

-- Public Read Policies (Published content only)
create policy "Public read published properties" on public.properties
  for select using (published = true);

create policy "Public read reels" on public.reels
  for select using (true);

create policy "Public read micro_markets" on public.micro_markets
  for select using (true);

create policy "Public read published journal" on public.journal_posts
  for select using (published = true);

create policy "Public read site_settings" on public.site_settings
  for select using (true);

create policy "Public read testimonials" on public.testimonials
  for select using (true);

create policy "Public read closings" on public.closed_mandates
  for select using (true);

-- Public Insert Policy for Leads (website forms can submit leads anonymously)
create policy "Public submit leads" on public.leads
  for insert with check (true);

-- Authenticated Admin Full Access Policies
create policy "Admin manage properties" on public.properties
  for all to authenticated using (true) with check (true);

create policy "Admin manage reels" on public.reels
  for all to authenticated using (true) with check (true);

create policy "Admin manage micro_markets" on public.micro_markets
  for all to authenticated using (true) with check (true);

create policy "Admin manage journal" on public.journal_posts
  for all to authenticated using (true) with check (true);

create policy "Admin manage site_settings" on public.site_settings
  for all to authenticated using (true) with check (true);

create policy "Admin manage testimonials" on public.testimonials
  for all to authenticated using (true) with check (true);

create policy "Admin manage closings" on public.closed_mandates
  for all to authenticated using (true) with check (true);

create policy "Admin manage leads" on public.leads
  for all to authenticated using (true) with check (true);

-- Storage Buckets (create in Supabase Dashboard -> Storage):
--   1. property-media (public read, authenticated write)
--   2. reels-media (public read, authenticated write)
--   3. journal-media (public read, authenticated write)
