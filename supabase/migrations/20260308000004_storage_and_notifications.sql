-- Storage buckets + helper RPCs for Phase 2

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  (
    'item-images',
    'item-images',
    false,
    8388608,
    array['image/jpeg', 'image/png', 'image/webp', 'image/heic']
  )
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Path convention: {institution_id}/{user_id}/{report_type}/{filename}

create or replace function public.storage_institution_id(object_name text)
returns uuid
language sql
immutable
as $$
  select nullif(split_part(object_name, '/', 1), '')::uuid;
$$;

create policy "Members can read own institution item images"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'item-images'
    and public.is_member_of(public.storage_institution_id(name))
  );

create policy "Members can upload item images to their institution path"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'item-images'
    and public.is_member_of(public.storage_institution_id(name))
    and split_part(name, '/', 2) = auth.uid()::text
  );

create policy "Owners can update their uploaded images"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'item-images'
    and split_part(name, '/', 2) = auth.uid()::text
  );

create policy "Owners or admins can delete images"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'item-images'
    and (
      split_part(name, '/', 2) = auth.uid()::text
      or public.has_role(
        public.storage_institution_id(name),
        array['admin', 'coordinator', 'super_admin']::public.user_role[]
      )
    )
  );

-- Idempotency keys for duplicate submission protection
alter table public.lost_reports
  add column if not exists client_request_id text;

alter table public.found_reports
  add column if not exists client_request_id text;

create unique index if not exists lost_reports_client_request_uidx
  on public.lost_reports (reporter_id, client_request_id)
  where client_request_id is not null;

create unique index if not exists found_reports_client_request_uidx
  on public.found_reports (reporter_id, client_request_id)
  where client_request_id is not null;

-- Contact preferences on profiles
alter table public.user_profiles
  add column if not exists notify_email boolean not null default true,
  add column if not exists notify_in_app boolean not null default true;

-- Seed a default institution for first onboarding (idempotent)
insert into public.institutions (id, name, slug, settings)
values (
  '11111111-1111-1111-1111-111111111111',
  'TRACEIQ Demo University',
  'traceiq-demo',
  '{"onboarding":"default"}'::jsonb
)
on conflict (slug) do nothing;

insert into public.campuses (id, institution_id, name, code)
values (
  '22222222-2222-2222-2222-222222222222',
  '11111111-1111-1111-1111-111111111111',
  'Main Campus',
  'MAIN'
)
on conflict do nothing;

insert into public.campus_locations (id, institution_id, campus_id, name, building, floor, zone)
values
  ('33333333-3333-3333-3333-333333333301', '11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222', 'Central Library', 'Library', '2', 'academic'),
  ('33333333-3333-3333-3333-333333333302', '11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222', 'Cafeteria Courtyard', 'Student Center', 'G', 'dining'),
  ('33333333-3333-3333-3333-333333333303', '11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222', 'Engineering Block A', 'Engineering', '1', 'academic'),
  ('33333333-3333-3333-3333-333333333304', '11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222', 'Sports Complex Lobby', 'Sports', 'G', 'recreation')
on conflict (id) do nothing;

-- Allow authenticated users to read the demo institution for onboarding
create policy "Authenticated can read active institutions for join"
  on public.institutions for select
  to authenticated
  using (is_active = true);

create policy "Users can create own membership once"
  on public.institution_memberships for insert
  to authenticated
  with check (user_id = auth.uid());

create policy "Users insert own notifications blocked"
  on public.notifications for insert
  to authenticated
  with check (false);

-- Service role / security definer helper to create notifications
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
  insert into public.notifications (institution_id, user_id, title, body, link)
  values (p_institution_id, p_user_id, p_title, p_body, p_link)
  returning id into new_id;
  return new_id;
end;
$$;

revoke all on function public.create_notification from public;
grant execute on function public.create_notification to authenticated, service_role;
