-- TRACEIQ initial schema
-- Multi-institution lost & found intelligence platform
-- Requires: pgcrypto, vector (pgvector)

create extension if not exists "pgcrypto";
create extension if not exists "vector";

-- ─────────────────────────────────────────────
-- Enums
-- ─────────────────────────────────────────────

create type public.user_role as enum (
  'student',
  'faculty',
  'security',
  'coordinator',
  'admin',
  'super_admin'
);

create type public.report_kind as enum ('lost', 'found');

create type public.workflow_status as enum (
  'REPORTED_LOST',
  'REPORTED_FOUND',
  'INVESTIGATING',
  'POTENTIAL_MATCH',
  'VERIFICATION_PENDING',
  'VERIFICATION_REQUIRED',
  'HUMAN_REVIEW',
  'APPROVED_FOR_HANDOVER',
  'READY_FOR_COLLECTION',
  'RECOVERED',
  'CLOSED',
  'REJECTED'
);

create type public.verification_status as enum (
  'pending',
  'additional_info_required',
  'passed',
  'failed',
  'manual_review_required'
);

create type public.agent_name as enum (
  'vision_detective',
  'semantic_detective',
  'location_intelligence',
  'matchmaking',
  'ownership_verification',
  'recovery_coordinator',
  'orchestrator'
);

create type public.agent_run_status as enum (
  'queued',
  'running',
  'completed',
  'failed',
  'cancelled'
);

-- ─────────────────────────────────────────────
-- Institutions & campus
-- ─────────────────────────────────────────────

create table public.institutions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  logo_url text,
  is_active boolean not null default true,
  settings jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create table public.campuses (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid not null references public.institutions(id) on delete cascade,
  name text not null,
  code text,
  timezone text not null default 'Asia/Kolkata',
  map_config jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (institution_id, name)
);

create table public.campus_locations (
  id uuid primary key default gen_random_uuid(),
  campus_id uuid not null references public.campuses(id) on delete cascade,
  institution_id uuid not null references public.institutions(id) on delete cascade,
  name text not null,
  building text,
  floor text,
  zone text,
  lat double precision,
  lng double precision,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create index campus_locations_institution_idx on public.campus_locations(institution_id);
create index campus_locations_campus_idx on public.campus_locations(campus_id);

-- ─────────────────────────────────────────────
-- Users & memberships
-- ─────────────────────────────────────────────

create table public.user_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  avatar_url text,
  phone text,
  preferred_language text not null default 'en',
  is_demo_user boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create table public.institution_memberships (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid not null references public.institutions(id) on delete cascade,
  user_id uuid not null references public.user_profiles(id) on delete cascade,
  role public.user_role not null default 'student',
  campus_id uuid references public.campuses(id) on delete set null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (institution_id, user_id)
);

create index memberships_user_idx on public.institution_memberships(user_id);
create index memberships_institution_idx on public.institution_memberships(institution_id);

-- ─────────────────────────────────────────────
-- Categories
-- ─────────────────────────────────────────────

create table public.item_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  parent_id uuid references public.item_categories(id) on delete set null,
  icon text,
  created_at timestamptz not null default now()
);

-- ─────────────────────────────────────────────
-- Reports
-- ─────────────────────────────────────────────

create table public.lost_reports (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid not null references public.institutions(id) on delete cascade,
  campus_id uuid references public.campuses(id) on delete set null,
  reporter_id uuid not null references public.user_profiles(id) on delete cascade,
  category_id uuid references public.item_categories(id) on delete set null,
  title text not null,
  description text not null,
  description_original text,
  language_code text not null default 'en',
  status public.workflow_status not null default 'REPORTED_LOST',
  lost_at timestamptz,
  location_id uuid references public.campus_locations(id) on delete set null,
  location_text text,
  color text,
  brand text,
  distinctive_features text,
  is_sensitive boolean not null default false,
  is_demo boolean not null default false,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create table public.found_reports (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid not null references public.institutions(id) on delete cascade,
  campus_id uuid references public.campuses(id) on delete set null,
  reporter_id uuid not null references public.user_profiles(id) on delete cascade,
  category_id uuid references public.item_categories(id) on delete set null,
  title text not null,
  description text not null,
  description_original text,
  language_code text not null default 'en',
  status public.workflow_status not null default 'REPORTED_FOUND',
  found_at timestamptz,
  location_id uuid references public.campus_locations(id) on delete set null,
  location_text text,
  color text,
  brand text,
  distinctive_features text,
  storage_location text,
  is_sensitive boolean not null default false,
  is_demo boolean not null default false,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create index lost_reports_institution_idx on public.lost_reports(institution_id) where deleted_at is null;
create index found_reports_institution_idx on public.found_reports(institution_id) where deleted_at is null;
create index lost_reports_status_idx on public.lost_reports(status);
create index found_reports_status_idx on public.found_reports(status);

create table public.item_images (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid not null references public.institutions(id) on delete cascade,
  lost_report_id uuid references public.lost_reports(id) on delete cascade,
  found_report_id uuid references public.found_reports(id) on delete cascade,
  storage_path text not null,
  is_primary boolean not null default false,
  width int,
  height int,
  quality_score real,
  quality_notes text,
  created_at timestamptz not null default now(),
  constraint item_images_one_report check (
    (lost_report_id is not null and found_report_id is null)
    or (lost_report_id is null and found_report_id is not null)
  )
);

create table public.item_attributes (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid not null references public.institutions(id) on delete cascade,
  lost_report_id uuid references public.lost_reports(id) on delete cascade,
  found_report_id uuid references public.found_reports(id) on delete cascade,
  source text not null default 'user', -- user | vision | semantic
  attributes jsonb not null default '{}'::jsonb,
  confidence real,
  created_at timestamptz not null default now(),
  constraint item_attributes_one_report check (
    (lost_report_id is not null and found_report_id is null)
    or (lost_report_id is null and found_report_id is not null)
  )
);

-- CLIP embeddings typically 512-d; adjust if model changes
create table public.item_embeddings (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid not null references public.institutions(id) on delete cascade,
  lost_report_id uuid references public.lost_reports(id) on delete cascade,
  found_report_id uuid references public.found_reports(id) on delete cascade,
  image_id uuid references public.item_images(id) on delete set null,
  modality text not null check (modality in ('image', 'text', 'multimodal')),
  model_name text not null,
  embedding vector(512) not null,
  created_at timestamptz not null default now(),
  constraint item_embeddings_one_report check (
    (lost_report_id is not null and found_report_id is null)
    or (lost_report_id is null and found_report_id is not null)
  )
);

create index item_embeddings_vector_idx
  on public.item_embeddings
  using ivfflat (embedding vector_cosine_ops)
  with (lists = 100);

-- ─────────────────────────────────────────────
-- Matching
-- ─────────────────────────────────────────────

create table public.candidate_matches (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid not null references public.institutions(id) on delete cascade,
  lost_report_id uuid not null references public.lost_reports(id) on delete cascade,
  found_report_id uuid not null references public.found_reports(id) on delete cascade,
  overall_score real not null,
  visual_score real,
  semantic_score real,
  attribute_score real,
  location_score real,
  time_score real,
  rank int,
  status public.workflow_status not null default 'POTENTIAL_MATCH',
  explanation text,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (lost_report_id, found_report_id)
);

create table public.match_evidence (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references public.candidate_matches(id) on delete cascade,
  evidence_type text not null, -- supporting | contradictory | missing
  component text not null,
  detail text not null,
  score real,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- ─────────────────────────────────────────────
-- Verification & recovery
-- ─────────────────────────────────────────────

create table public.verification_sessions (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid not null references public.institutions(id) on delete cascade,
  match_id uuid not null references public.candidate_matches(id) on delete cascade,
  claimant_id uuid not null references public.user_profiles(id) on delete cascade,
  status public.verification_status not null default 'pending',
  risk_score real,
  reviewer_id uuid references public.user_profiles(id) on delete set null,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.verification_questions (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.verification_sessions(id) on delete cascade,
  prompt text not null,
  expected_signal text, -- internal only; never expose to claimant
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table public.verification_answers (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.verification_questions(id) on delete cascade,
  session_id uuid not null references public.verification_sessions(id) on delete cascade,
  answer_text text not null,
  evaluation jsonb,
  created_at timestamptz not null default now()
);

create table public.recovery_tasks (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid not null references public.institutions(id) on delete cascade,
  match_id uuid not null references public.candidate_matches(id) on delete cascade,
  status public.workflow_status not null default 'APPROVED_FOR_HANDOVER',
  handover_location_id uuid references public.campus_locations(id) on delete set null,
  handover_location_text text,
  scheduled_at timestamptz,
  completed_at timestamptz,
  assigned_to uuid references public.user_profiles(id) on delete set null,
  timeline jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ─────────────────────────────────────────────
-- Agents
-- ─────────────────────────────────────────────

create table public.agent_runs (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid not null references public.institutions(id) on delete cascade,
  agent public.agent_name not null,
  status public.agent_run_status not null default 'queued',
  lost_report_id uuid references public.lost_reports(id) on delete set null,
  found_report_id uuid references public.found_reports(id) on delete set null,
  match_id uuid references public.candidate_matches(id) on delete set null,
  input_schema jsonb,
  output_schema jsonb,
  error text,
  started_at timestamptz,
  finished_at timestamptz,
  duration_ms int,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.agent_events (
  id uuid primary key default gen_random_uuid(),
  run_id uuid not null references public.agent_runs(id) on delete cascade,
  institution_id uuid not null references public.institutions(id) on delete cascade,
  agent public.agent_name not null,
  event_type text not null,
  message text not null,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index agent_events_institution_created_idx
  on public.agent_events(institution_id, created_at desc);

-- ─────────────────────────────────────────────
-- Fraud, notifications, digital identity, audit
-- ─────────────────────────────────────────────

create table public.fraud_indicators (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid not null references public.institutions(id) on delete cascade,
  user_id uuid references public.user_profiles(id) on delete set null,
  session_id uuid references public.verification_sessions(id) on delete set null,
  indicator_type text not null,
  severity text not null default 'low',
  explanation text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid not null references public.institutions(id) on delete cascade,
  user_id uuid not null references public.user_profiles(id) on delete cascade,
  title text not null,
  body text not null,
  link text,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.digital_item_profiles (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid not null references public.institutions(id) on delete cascade,
  owner_id uuid not null references public.user_profiles(id) on delete cascade,
  title text not null,
  category_id uuid references public.item_categories(id) on delete set null,
  attributes jsonb not null default '{}'::jsonb,
  reference_image_path text,
  notes_private text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid references public.institutions(id) on delete set null,
  actor_id uuid references public.user_profiles(id) on delete set null,
  action text not null,
  entity_type text,
  entity_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- ─────────────────────────────────────────────
-- updated_at helper
-- ─────────────────────────────────────────────

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger institutions_updated before update on public.institutions
  for each row execute function public.set_updated_at();
create trigger campuses_updated before update on public.campuses
  for each row execute function public.set_updated_at();
create trigger campus_locations_updated before update on public.campus_locations
  for each row execute function public.set_updated_at();
create trigger user_profiles_updated before update on public.user_profiles
  for each row execute function public.set_updated_at();
create trigger memberships_updated before update on public.institution_memberships
  for each row execute function public.set_updated_at();
create trigger lost_reports_updated before update on public.lost_reports
  for each row execute function public.set_updated_at();
create trigger found_reports_updated before update on public.found_reports
  for each row execute function public.set_updated_at();
create trigger candidate_matches_updated before update on public.candidate_matches
  for each row execute function public.set_updated_at();
create trigger verification_sessions_updated before update on public.verification_sessions
  for each row execute function public.set_updated_at();
create trigger recovery_tasks_updated before update on public.recovery_tasks
  for each row execute function public.set_updated_at();
create trigger digital_item_profiles_updated before update on public.digital_item_profiles
  for each row execute function public.set_updated_at();

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.user_profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1))
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
