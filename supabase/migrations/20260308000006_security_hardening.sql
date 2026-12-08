-- Security hardening for live Supabase mode.
-- Apply with the other migrations. This file does not change the hosted
-- database until it is run there.
-- Demonstration mode (DEMO_MODE=true) does not use these policies.

-- ─────────────────────────────────────────────
-- Membership: self-serve cannot grant staff roles
-- The app allow-lists student/faculty, but PostgREST uses the anon key.
-- The previous insert policy only checked user_id, so a member could
-- insert role = super_admin. is_super_admin() is global.
-- ─────────────────────────────────────────────

drop policy if exists "Users can create own membership once" on public.institution_memberships;

create policy "Users join as student or faculty"
  on public.institution_memberships for insert
  to authenticated
  with check (
    user_id = auth.uid()
    and role in ('student'::public.user_role, 'faculty'::public.user_role)
  );

create or replace function public.enforce_membership_role_floor()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  -- No end-user JWT: SQL editor, migrations, or the service role.
  if auth.uid() is null then
    return new;
  end if;

  if tg_op = 'INSERT' and new.role not in ('student', 'faculty') then
    raise exception 'Staff roles cannot be self-assigned';
  end if;

  if tg_op = 'UPDATE'
     and new.role is distinct from old.role
     and new.role not in ('student', 'faculty') then
    raise exception 'Role changes to staff require an administrator';
  end if;

  return new;
end;
$$;

drop trigger if exists membership_role_floor on public.institution_memberships;
create trigger membership_role_floor
  before insert or update on public.institution_memberships
  for each row
  execute function public.enforce_membership_role_floor();

-- ─────────────────────────────────────────────
-- Verification answers stay off the claimant API
-- Row select previously returned every column, including expected_signal.
-- ─────────────────────────────────────────────

revoke select on table public.verification_questions from public, anon, authenticated;
grant select (id, session_id, prompt, sort_order, created_at)
  on table public.verification_questions to authenticated;

-- ─────────────────────────────────────────────
-- Baseline RPC: caller-supplied scores stay inside one institution
-- Scores are still computed by the app and sent in. This stops a member
-- of institution A from updating reports in institution B.
-- ─────────────────────────────────────────────

create or replace function public.upsert_baseline_match(
  p_institution_id uuid,
  p_lost_report_id uuid,
  p_found_report_id uuid,
  p_overall_score real,
  p_semantic_score real,
  p_attribute_score real,
  p_location_score real,
  p_time_score real,
  p_explanation text,
  p_evidence jsonb
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  match_id uuid;
  evidence_item jsonb;
begin
  if auth.uid() is null then
    raise exception 'Not authenticated';
  end if;

  if not public.is_member_of(p_institution_id) then
    raise exception 'Not a member of institution';
  end if;

  if p_overall_score is null or p_overall_score < 0 or p_overall_score > 1
     or (p_semantic_score is not null and (p_semantic_score < 0 or p_semantic_score > 1))
     or (p_attribute_score is not null and (p_attribute_score < 0 or p_attribute_score > 1))
     or (p_location_score is not null and (p_location_score < 0 or p_location_score > 1))
     or (p_time_score is not null and (p_time_score < 0 or p_time_score > 1)) then
    raise exception 'Scores must be between 0 and 1';
  end if;

  if not exists (
    select 1 from public.lost_reports l
    where l.id = p_lost_report_id
      and l.institution_id = p_institution_id
      and l.deleted_at is null
  ) then
    raise exception 'Lost report is not in this institution';
  end if;

  if not exists (
    select 1 from public.found_reports f
    where f.id = p_found_report_id
      and f.institution_id = p_institution_id
      and f.deleted_at is null
  ) then
    raise exception 'Found report is not in this institution';
  end if;

  insert into public.candidate_matches (
    institution_id,
    lost_report_id,
    found_report_id,
    overall_score,
    visual_score,
    semantic_score,
    attribute_score,
    location_score,
    time_score,
    status,
    explanation
  )
  values (
    p_institution_id,
    p_lost_report_id,
    p_found_report_id,
    p_overall_score,
    null,
    p_semantic_score,
    p_attribute_score,
    p_location_score,
    p_time_score,
    'POTENTIAL_MATCH',
    p_explanation
  )
  on conflict (lost_report_id, found_report_id)
  do update set
    overall_score = excluded.overall_score,
    semantic_score = excluded.semantic_score,
    attribute_score = excluded.attribute_score,
    location_score = excluded.location_score,
    time_score = excluded.time_score,
    explanation = excluded.explanation,
    status = 'POTENTIAL_MATCH',
    updated_at = now()
  returning id into match_id;

  delete from public.match_evidence where match_evidence.match_id = match_id;

  for evidence_item in select * from jsonb_array_elements(coalesce(p_evidence, '[]'::jsonb))
  loop
    insert into public.match_evidence (
      match_id,
      evidence_type,
      component,
      detail,
      score,
      metadata
    )
    values (
      match_id,
      evidence_item->>'evidence_type',
      evidence_item->>'component',
      evidence_item->>'detail',
      nullif(evidence_item->>'score', '')::real,
      coalesce(evidence_item->'metadata', '{}'::jsonb)
    );
  end loop;

  update public.lost_reports
    set status = 'POTENTIAL_MATCH'
    where id = p_lost_report_id
      and institution_id = p_institution_id
      and status in ('REPORTED_LOST', 'INVESTIGATING');

  update public.found_reports
    set status = 'POTENTIAL_MATCH'
    where id = p_found_report_id
      and institution_id = p_institution_id
      and status in ('REPORTED_FOUND', 'INVESTIGATING');

  return match_id;
end;
$$;

revoke all on function public.upsert_baseline_match from public;
grant execute on function public.upsert_baseline_match to authenticated, service_role;

-- ─────────────────────────────────────────────
-- Sensitive report images follow the same visibility as the report
-- ─────────────────────────────────────────────

drop policy if exists "Members read images" on public.item_images;

create policy "Members read images they are allowed to see"
  on public.item_images for select
  using (
    public.is_member_of(institution_id)
    and (
      public.has_role(
        institution_id,
        array['admin','coordinator','security','super_admin']::public.user_role[]
      )
      or (
        lost_report_id is not null
        and exists (
          select 1 from public.lost_reports r
          where r.id = lost_report_id
            and r.deleted_at is null
            and (r.is_sensitive = false or r.reporter_id = auth.uid())
        )
      )
      or (
        found_report_id is not null
        and exists (
          select 1 from public.found_reports r
          where r.id = found_report_id
            and r.deleted_at is null
            and (r.is_sensitive = false or r.reporter_id = auth.uid())
        )
      )
    )
  );

drop policy if exists "Members insert images" on public.item_images;

create policy "Reporters insert images on their reports"
  on public.item_images for insert
  to authenticated
  with check (
    public.is_member_of(institution_id)
    and (
      (
        lost_report_id is not null
        and found_report_id is null
        and exists (
          select 1 from public.lost_reports r
          where r.id = lost_report_id
            and r.institution_id = item_images.institution_id
            and r.reporter_id = auth.uid()
            and r.deleted_at is null
        )
      )
      or (
        found_report_id is not null
        and lost_report_id is null
        and exists (
          select 1 from public.found_reports r
          where r.id = found_report_id
            and r.institution_id = item_images.institution_id
            and r.reporter_id = auth.uid()
            and r.deleted_at is null
        )
      )
    )
  );

create or replace function public.try_storage_uuid(value text)
returns uuid
language plpgsql
immutable
as $$
begin
  if value is null or value !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
    return null;
  end if;
  return value::uuid;
exception
  when others then
    return null;
end;
$$;

drop policy if exists "Members can read own institution item images" on storage.objects;

create policy "Members read stored images they are allowed to see"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'item-images'
    and public.is_member_of(public.storage_institution_id(name))
    and (
      split_part(name, '/', 2) = auth.uid()::text
      or public.has_role(
        public.storage_institution_id(name),
        array['admin','coordinator','security','super_admin']::public.user_role[]
      )
      or (
        split_part(name, '/', 3) = 'lost'
        and exists (
          select 1 from public.lost_reports r
          where r.id = public.try_storage_uuid(split_part(name, '/', 4))
            and r.institution_id = public.storage_institution_id(name)
            and r.deleted_at is null
            and r.is_sensitive = false
        )
      )
      or (
        split_part(name, '/', 3) = 'found'
        and exists (
          select 1 from public.found_reports r
          where r.id = public.try_storage_uuid(split_part(name, '/', 4))
            and r.institution_id = public.storage_institution_id(name)
            and r.deleted_at is null
            and r.is_sensitive = false
        )
      )
    )
  );
