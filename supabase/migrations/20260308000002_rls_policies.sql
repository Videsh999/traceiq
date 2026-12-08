-- TRACEIQ Row Level Security
-- Institution isolation + role-aware access

-- Helpers
create or replace function public.is_member_of(inst uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.institution_memberships m
    where m.institution_id = inst
      and m.user_id = auth.uid()
      and m.is_active = true
  );
$$;

create or replace function public.has_role(inst uuid, roles public.user_role[])
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.institution_memberships m
    where m.institution_id = inst
      and m.user_id = auth.uid()
      and m.is_active = true
      and m.role = any(roles)
  );
$$;

create or replace function public.is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.institution_memberships m
    where m.user_id = auth.uid()
      and m.is_active = true
      and m.role = 'super_admin'
  );
$$;

alter table public.institutions enable row level security;
alter table public.campuses enable row level security;
alter table public.campus_locations enable row level security;
alter table public.user_profiles enable row level security;
alter table public.institution_memberships enable row level security;
alter table public.item_categories enable row level security;
alter table public.lost_reports enable row level security;
alter table public.found_reports enable row level security;
alter table public.item_images enable row level security;
alter table public.item_attributes enable row level security;
alter table public.item_embeddings enable row level security;
alter table public.candidate_matches enable row level security;
alter table public.match_evidence enable row level security;
alter table public.verification_sessions enable row level security;
alter table public.verification_questions enable row level security;
alter table public.verification_answers enable row level security;
alter table public.recovery_tasks enable row level security;
alter table public.agent_runs enable row level security;
alter table public.agent_events enable row level security;
alter table public.fraud_indicators enable row level security;
alter table public.notifications enable row level security;
alter table public.digital_item_profiles enable row level security;
alter table public.audit_logs enable row level security;

-- Profiles
create policy "Users read own profile"
  on public.user_profiles for select
  using (id = auth.uid() or public.is_super_admin());

create policy "Users update own profile"
  on public.user_profiles for update
  using (id = auth.uid());

-- Memberships
create policy "Members read memberships in institution"
  on public.institution_memberships for select
  using (public.is_member_of(institution_id) or user_id = auth.uid());

-- Institutions / campuses / locations
create policy "Members read institutions"
  on public.institutions for select
  using (public.is_member_of(id) or public.is_super_admin());

create policy "Members read campuses"
  on public.campuses for select
  using (public.is_member_of(institution_id));

create policy "Members read locations"
  on public.campus_locations for select
  using (public.is_member_of(institution_id));

create policy "Admins manage locations"
  on public.campus_locations for all
  using (public.has_role(institution_id, array['admin','coordinator','super_admin']::public.user_role[]));

-- Categories (global read)
create policy "Authenticated read categories"
  on public.item_categories for select
  to authenticated
  using (true);

-- Lost / found reports
create policy "Members read lost reports"
  on public.lost_reports for select
  using (
    public.is_member_of(institution_id)
    and deleted_at is null
    and (
      reporter_id = auth.uid()
      or is_sensitive = false
      or public.has_role(institution_id, array['admin','coordinator','security','super_admin']::public.user_role[])
    )
  );

create policy "Users create lost reports"
  on public.lost_reports for insert
  with check (
    reporter_id = auth.uid()
    and public.is_member_of(institution_id)
  );

create policy "Owners or admins update lost reports"
  on public.lost_reports for update
  using (
    reporter_id = auth.uid()
    or public.has_role(institution_id, array['admin','coordinator','super_admin']::public.user_role[])
  );

create policy "Members read found reports"
  on public.found_reports for select
  using (
    public.is_member_of(institution_id)
    and deleted_at is null
    and (
      reporter_id = auth.uid()
      or is_sensitive = false
      or public.has_role(institution_id, array['admin','coordinator','security','super_admin']::public.user_role[])
    )
  );

create policy "Users create found reports"
  on public.found_reports for insert
  with check (
    reporter_id = auth.uid()
    and public.is_member_of(institution_id)
  );

create policy "Owners or admins update found reports"
  on public.found_reports for update
  using (
    reporter_id = auth.uid()
    or public.has_role(institution_id, array['admin','coordinator','super_admin']::public.user_role[])
  );

-- Images / attributes / embeddings (institution members)
create policy "Members read images"
  on public.item_images for select
  using (public.is_member_of(institution_id));

create policy "Members insert images"
  on public.item_images for insert
  with check (public.is_member_of(institution_id));

create policy "Members read attributes"
  on public.item_attributes for select
  using (public.is_member_of(institution_id));

create policy "Members read embeddings meta"
  on public.item_embeddings for select
  using (public.is_member_of(institution_id));

-- Matches & evidence
create policy "Members read matches"
  on public.candidate_matches for select
  using (public.is_member_of(institution_id));

create policy "Members read match evidence"
  on public.match_evidence for select
  using (
    exists (
      select 1 from public.candidate_matches m
      where m.id = match_id and public.is_member_of(m.institution_id)
    )
  );

-- Verification: claimants see sessions; NEVER expose expected_signal via API views
create policy "Claimants and staff read verification sessions"
  on public.verification_sessions for select
  using (
    claimant_id = auth.uid()
    or public.has_role(institution_id, array['admin','coordinator','security','super_admin']::public.user_role[])
  );

create policy "Claimants read their questions"
  on public.verification_questions for select
  using (
    exists (
      select 1 from public.verification_sessions s
      where s.id = session_id
        and (s.claimant_id = auth.uid()
          or public.has_role(s.institution_id, array['admin','coordinator','security','super_admin']::public.user_role[]))
    )
  );

-- Answers: claimant can insert own; staff can read for review
create policy "Claimants insert answers"
  on public.verification_answers for insert
  with check (
    exists (
      select 1 from public.verification_sessions s
      where s.id = session_id and s.claimant_id = auth.uid()
    )
  );

create policy "Staff read answers"
  on public.verification_answers for select
  using (
    exists (
      select 1 from public.verification_sessions s
      where s.id = session_id
        and public.has_role(s.institution_id, array['admin','coordinator','security','super_admin']::public.user_role[])
    )
  );

-- Recovery
create policy "Members read recovery tasks"
  on public.recovery_tasks for select
  using (public.is_member_of(institution_id));

-- Agent activity (members can observe; writes via service role)
create policy "Members read agent runs"
  on public.agent_runs for select
  using (public.is_member_of(institution_id));

create policy "Members read agent events"
  on public.agent_events for select
  using (public.is_member_of(institution_id));

-- Fraud indicators: staff only
create policy "Staff read fraud indicators"
  on public.fraud_indicators for select
  using (public.has_role(institution_id, array['admin','coordinator','security','super_admin']::public.user_role[]));

-- Notifications
create policy "Users read own notifications"
  on public.notifications for select
  using (user_id = auth.uid());

create policy "Users update own notifications"
  on public.notifications for update
  using (user_id = auth.uid());

-- Digital item profiles: owner only
create policy "Owners manage digital item profiles"
  on public.digital_item_profiles for all
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

-- Audit: staff
create policy "Staff read audit logs"
  on public.audit_logs for select
  using (
    institution_id is null and public.is_super_admin()
    or (institution_id is not null and public.has_role(institution_id, array['admin','super_admin']::public.user_role[]))
  );

-- NOTE: Service role bypasses RLS for agent writes / orchestrator.
-- Never expose SUPABASE_SERVICE_ROLE_KEY to the browser.
