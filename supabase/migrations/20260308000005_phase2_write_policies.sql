-- Phase 2 write paths for matching + realtime notifications

-- Members cannot directly forge matches; matching runs via security definer RPC.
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

  for evidence_item in select * from jsonb_array_elements(p_evidence)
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
      and status in ('REPORTED_LOST', 'INVESTIGATING');

  update public.found_reports
    set status = 'POTENTIAL_MATCH'
    where id = p_found_report_id
      and status in ('REPORTED_FOUND', 'INVESTIGATING');

  return match_id;
end;
$$;

revoke all on function public.upsert_baseline_match from public;
grant execute on function public.upsert_baseline_match to authenticated, service_role;

-- Harden notification helper: caller must share institution with recipient membership
create or replace function public.create_notification(
  p_institution_id uuid,
  p_user_id uuid,
  p_title text,
  p_body text,
  p_link text default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  new_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Not authenticated';
  end if;

  if not public.is_member_of(p_institution_id) then
    raise exception 'Not a member of institution';
  end if;

  if not exists (
    select 1 from public.institution_memberships m
    where m.institution_id = p_institution_id
      and m.user_id = p_user_id
      and m.is_active = true
  ) then
    raise exception 'Recipient is not a member of institution';
  end if;

  insert into public.notifications (institution_id, user_id, title, body, link)
  values (p_institution_id, p_user_id, p_title, p_body, p_link)
  returning id into new_id;

  return new_id;
end;
$$;

-- Realtime for in-app notifications
alter table public.notifications replica identity full;

do $$
begin
  begin
    alter publication supabase_realtime add table public.notifications;
  exception
    when duplicate_object then null;
  end;
end $$;
