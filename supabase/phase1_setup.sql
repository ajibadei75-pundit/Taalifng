-- Taalif NG | Phase 1 foundation: roles, profiles, student profiles, consent, audit, notifications, announcements, support, counsellor assignment.
-- Principles: RLS on every table, deny by default, least-privilege column grants, privileged changes only through audited SECURITY DEFINER functions.

create schema if not exists private;
grant usage on schema private to authenticated;

-- The previous prototype site had a table named announcements with a different shape. Keep it under a legacy name.
do $$ begin
  if exists (select 1 from information_schema.columns where table_schema='public' and table_name='announcements' and column_name='message') then
    alter table public.announcements rename to legacy_announcements;
  end if;
end $$;

-- ---------- 1. Extend existing profiles ----------
alter table public.profiles
  add column if not exists avatar_url text,
  add column if not exists status text not null default 'active',
  add column if not exists preferred_contact text,
  add column if not exists updated_at timestamptz not null default now();
alter table public.profiles drop constraint if exists profiles_status_check;
alter table public.profiles add constraint profiles_status_check check (status in ('active','suspended'));
alter table public.profiles drop constraint if exists profiles_contact_check;
alter table public.profiles add constraint profiles_contact_check check (preferred_contact is null or preferred_contact in ('email','phone','whatsapp'));

-- ---------- 2. Tables ----------
create table if not exists public.student_profiles(
  user_id uuid primary key references public.profiles(id) on delete cascade,
  date_of_birth date check (date_of_birth is null or date_of_birth between date '1950-01-01' and current_date),
  state text, lga text, secondary_school text,
  completion_year integer check (completion_year is null or completion_year between 1990 and 2100),
  exam_status text check (exam_status is null or exam_status in ('not_started','waec_written','neco_written','jamb_written','awaiting_results','post_utme','admitted','other')),
  favourite_subjects text[] not null default '{}', strongest_subjects text[] not null default '{}', weakest_subjects text[] not null default '{}',
  interests text[] not null default '{}', learning_preferences text[] not null default '{}',
  aspirations text check (char_length(aspirations) <= 1500),
  financial_considerations text check (financial_considerations is null or financial_considerations in ('self_funded','family_support','need_scholarship','need_loan','mixed','undecided')),
  preferred_locations text[] not null default '{}',
  profile_stage text not null default 'registered' check (profile_stage in ('registered','profiled','assessed','counselling','selected','roadmap')),
  profile_completion integer not null default 0 check (profile_completion between 0 and 100),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now());

create table if not exists public.academic_backgrounds(
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.student_profiles(user_id) on delete cascade,
  exam_type text not null check (exam_type in ('WAEC','NECO','NABTEB','JAMB UTME','Other')),
  exam_year integer not null check (exam_year between 1990 and 2100),
  subject text not null check (char_length(subject) between 2 and 60),
  grade text check (char_length(grade) <= 6),
  score integer check (score is null or score between 0 and 400),
  created_at timestamptz not null default now(),
  unique (student_id, exam_type, exam_year, subject));

create table if not exists public.parent_guardian_links(
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references public.profiles(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  relationship text not null default 'Parent' check (relationship in ('Parent','Guardian','Sponsor')),
  guardian_authorised boolean not null default true,
  student_consent boolean not null default false,
  status text not null default 'pending' check (status in ('pending','approved','revoked')),
  created_at timestamptz not null default now(),
  unique (parent_id, student_id),
  check (parent_id <> student_id),
  constraint link_approval_needs_consent check (status <> 'approved' or (student_consent and guardian_authorised)));

create table if not exists public.consent_records(
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  consent_type text not null check (consent_type in ('privacy_notice','terms','guardian_consent','share_with_counsellor','share_with_parent','share_with_representative','marketing')),
  granted boolean not null,
  policy_version text not null default '1.0',
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now());

create table if not exists public.audit_logs(
  id bigint generated always as identity primary key,
  actor_id uuid, action text not null, entity_type text not null, entity_id text,
  details jsonb not null default '{}'::jsonb, created_at timestamptz not null default now());

create table if not exists public.platform_settings(
  key text primary key check (char_length(key) <= 80),
  value jsonb not null default 'null'::jsonb, is_public boolean not null default false, description text,
  updated_by uuid references auth.users on delete set null, updated_at timestamptz not null default now());

create table if not exists public.notifications(
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  type text not null default 'info' check (char_length(type) <= 40),
  title text not null check (char_length(title) <= 160), body text check (char_length(body) <= 1000), link text,
  read_at timestamptz, created_at timestamptz not null default now());
create table if not exists public.notification_preferences(
  user_id uuid primary key references public.profiles(id) on delete cascade,
  in_app boolean not null default true, email boolean not null default true, push boolean not null default false, whatsapp boolean not null default false,
  updated_at timestamptz not null default now());

create table if not exists public.announcements(
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 3 and 160), body text not null check (char_length(body) between 3 and 4000),
  audience text[] not null default '{all}',
  status text not null default 'draft' check (status in ('draft','under_review','approved','published','archived')),
  published_at timestamptz, expires_at timestamptz,
  created_by uuid default auth.uid() references auth.users on delete set null,
  approved_by uuid references auth.users on delete set null,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  constraint published_needs_approval check (status <> 'published' or approved_by is not null));

create table if not exists public.support_tickets(
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  category text not null default 'general' check (char_length(category) <= 40),
  subject text not null check (char_length(subject) between 3 and 160), message text not null check (char_length(message) between 5 and 4000),
  status text not null default 'open' check (status in ('open','in_progress','resolved','closed')),
  priority text not null default 'normal' check (priority in ('low','normal','high')),
  assigned_to uuid references auth.users on delete set null,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table if not exists public.support_replies(
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid not null references public.support_tickets(id) on delete cascade,
  author_id uuid not null default auth.uid() references auth.users on delete cascade,
  message text not null check (char_length(message) between 1 and 4000), created_at timestamptz not null default now());
create table if not exists public.contact_messages(
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120), email text not null check (char_length(email) between 3 and 200),
  message text not null check (char_length(message) between 5 and 4000),
  status text not null default 'new' check (status in ('new','read','closed')), created_at timestamptz not null default now());

create table if not exists public.counsellors(
  user_id uuid primary key references public.profiles(id) on delete cascade,
  specialisation text[] not null default '{}', bio text check (char_length(bio) <= 1000),
  max_students integer not null default 40 check (max_students between 1 and 500),
  is_active boolean not null default true, created_at timestamptz not null default now());
create table if not exists public.counsellor_assignments(
  id uuid primary key default gen_random_uuid(),
  counsellor_id uuid not null references public.counsellors(user_id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'active' check (status in ('active','ended')),
  assigned_by uuid default auth.uid() references auth.users on delete set null,
  assigned_at timestamptz not null default now(), ended_at timestamptz);
create unique index if not exists one_active_counsellor_per_student on public.counsellor_assignments(student_id) where status = 'active';

-- foreign key indexes
create index if not exists academic_backgrounds_student_idx on public.academic_backgrounds(student_id);
create index if not exists parent_links_student_idx on public.parent_guardian_links(student_id);
create index if not exists consent_user_idx on public.consent_records(user_id);
create index if not exists audit_actor_idx on public.audit_logs(actor_id);
create index if not exists audit_created_idx on public.audit_logs(created_at desc);
create index if not exists notifications_user_idx on public.notifications(user_id, created_at desc);
create index if not exists announcements_status_idx on public.announcements(status, published_at desc);
create index if not exists announcements_created_by_idx on public.announcements(created_by);
create index if not exists tickets_user_idx on public.support_tickets(user_id);
create index if not exists tickets_assigned_idx on public.support_tickets(assigned_to);
create index if not exists replies_ticket_idx on public.support_replies(ticket_id);
create index if not exists replies_author_idx on public.support_replies(author_id);
create index if not exists assignments_counsellor_idx on public.counsellor_assignments(counsellor_id);
create index if not exists assignments_assigned_by_idx on public.counsellor_assignments(assigned_by);
create index if not exists settings_updated_by_idx on public.platform_settings(updated_by);

-- ---------- 3. Helper functions (private, not exposed through the API) ----------
create or replace function private.has_any_role(roles text[]) returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from public.user_roles where user_id = (select auth.uid()) and role = any(roles)) $$;
create or replace function private.is_admin() returns boolean language sql stable security definer set search_path = public as
$$ select private.has_any_role(array['admin','super_admin']) $$;
create or replace function private.is_super_admin() returns boolean language sql stable security definer set search_path = public as
$$ select private.has_any_role(array['super_admin']) $$;
create or replace function private.my_roles() returns text[] language sql stable security definer set search_path = public as
$$ select coalesce(array_agg(role), '{}') from public.user_roles where user_id = (select auth.uid()) $$;
create or replace function private.is_my_student(p_student uuid) returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from public.counsellor_assignments a where a.student_id = p_student and a.counsellor_id = (select auth.uid()) and a.status = 'active') $$;
create or replace function private.is_my_child(p_student uuid) returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from public.parent_guardian_links l where l.student_id = p_student and l.parent_id = (select auth.uid()) and l.status = 'approved') $$;
create or replace function private.is_my_counsellor(p_counsellor uuid) returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from public.counsellor_assignments a where a.counsellor_id = p_counsellor and a.student_id = (select auth.uid()) and a.status = 'active') $$;
create or replace function private.audit(p_action text, p_type text, p_id text, p_details jsonb default '{}') returns void language sql security definer set search_path = public as
$$ insert into public.audit_logs(actor_id, action, entity_type, entity_id, details) values ((select auth.uid()), p_action, p_type, p_id, coalesce(p_details, '{}')) $$;
create or replace function private.notify(p_user uuid, p_type text, p_title text, p_body text, p_link text default null) returns void language sql security definer set search_path = public as
$$ insert into public.notifications(user_id, type, title, body, link) select p_user, p_type, p_title, p_body, p_link
   where coalesce((select in_app from public.notification_preferences where user_id = p_user), true) $$;
revoke execute on all functions in schema private from public, anon;
grant execute on all functions in schema private to authenticated;

-- ---------- 4. Triggers ----------
create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
declare t text := coalesce(new.raw_user_meta_data->>'account_type', 'student');
begin
  if t not in ('student','parent') then t := 'student'; end if;
  insert into public.profiles(id, full_name, email, phone) values (new.id, coalesce(new.raw_user_meta_data->>'full_name',''), new.email, nullif(new.raw_user_meta_data->>'phone',''))
    on conflict (id) do update set email = excluded.email;
  insert into public.user_roles(user_id, role) values (new.id, t) on conflict do nothing;
  insert into public.notification_preferences(user_id) values (new.id) on conflict do nothing;
  if t = 'student' then insert into public.student_profiles(user_id) values (new.id) on conflict do nothing; end if;
  return new;
end $$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;

create or replace function private.touch_updated_at() returns trigger language plpgsql as $$ begin new.updated_at := now(); return new; end $$;
create or replace function private.student_profile_compute() returns trigger language plpgsql as $$
declare filled int := 0;
begin
  filled := (case when new.date_of_birth is not null then 1 else 0 end) + (case when coalesce(new.state,'') <> '' then 1 else 0 end) + (case when coalesce(new.lga,'') <> '' then 1 else 0 end)
    + (case when coalesce(new.secondary_school,'') <> '' then 1 else 0 end) + (case when new.completion_year is not null then 1 else 0 end) + (case when new.exam_status is not null then 1 else 0 end)
    + (case when cardinality(new.favourite_subjects) > 0 then 1 else 0 end) + (case when cardinality(new.strongest_subjects) > 0 then 1 else 0 end) + (case when cardinality(new.weakest_subjects) > 0 then 1 else 0 end)
    + (case when cardinality(new.interests) > 0 then 1 else 0 end) + (case when cardinality(new.learning_preferences) > 0 then 1 else 0 end) + (case when coalesce(new.aspirations,'') <> '' then 1 else 0 end)
    + (case when new.financial_considerations is not null then 1 else 0 end) + (case when cardinality(new.preferred_locations) > 0 then 1 else 0 end);
  new.profile_completion := round(filled * 100.0 / 14);
  if new.profile_stage = 'registered' and new.profile_completion >= 80 then new.profile_stage := 'profiled'; end if;
  new.updated_at := now();
  return new;
end $$;
create trigger student_profile_compute before insert or update on public.student_profiles for each row execute function private.student_profile_compute();
create trigger profiles_touch before update on public.profiles for each row execute function private.touch_updated_at();
create trigger announcements_touch before update on public.announcements for each row execute function private.touch_updated_at();
create trigger tickets_touch before update on public.support_tickets for each row execute function private.touch_updated_at();

create or replace function private.announcement_guard() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.status = 'approved' and old.status is distinct from 'approved' then
    if (select auth.uid()) = new.created_by and not private.is_super_admin() then raise exception 'A different administrator must approve this announcement'; end if;
    new.approved_by := (select auth.uid());
  end if;
  if new.status = 'published' then
    if new.approved_by is null then raise exception 'An announcement must be approved before it is published'; end if;
    if new.published_at is null then new.published_at := now(); end if;
  end if;
  return new;
end $$;
create trigger announcement_guard before update on public.announcements for each row execute function private.announcement_guard();

create or replace function private.audit_change() returns trigger language plpgsql security definer set search_path = public as $$
begin
  perform private.audit(tg_op, tg_table_name, coalesce((case when tg_op = 'DELETE' then to_jsonb(old) else to_jsonb(new) end)->>'id', (case when tg_op = 'DELETE' then to_jsonb(old) else to_jsonb(new) end)->>'user_id', (case when tg_op = 'DELETE' then to_jsonb(old) else to_jsonb(new) end)->>'key'),
    case when tg_op = 'DELETE' then to_jsonb(old) else to_jsonb(new) end);
  return coalesce(new, old);
end $$;
create trigger audit_user_roles after insert or delete on public.user_roles for each row execute function private.audit_change();
create trigger audit_platform_settings after insert or update or delete on public.platform_settings for each row execute function private.audit_change();
create trigger audit_counsellor_assignments after insert or update on public.counsellor_assignments for each row execute function private.audit_change();
create trigger audit_announcements after update or delete on public.announcements for each row execute function private.audit_change();

-- ---------- 5. Privileged functions ----------
create or replace function public.admin_set_role(p_user uuid, p_role text, p_grant boolean) returns void language plpgsql security definer set search_path = public as $$
begin
  if not private.is_admin() then raise exception 'Not allowed'; end if;
  if p_role not in ('student','parent','counsellor','representative','admin','super_admin') then raise exception 'Unknown role'; end if;
  if p_role in ('admin','super_admin') and not private.is_super_admin() then raise exception 'Only a super administrator can change administrator roles'; end if;
  if not p_grant and p_user = (select auth.uid()) and p_role in ('admin','super_admin') then raise exception 'You cannot remove your own administrator role'; end if;
  if p_grant then
    insert into public.user_roles(user_id, role) values (p_user, p_role) on conflict do nothing;
    if p_role = 'counsellor' then insert into public.counsellors(user_id) values (p_user) on conflict do nothing; end if;
    if p_role = 'student' then insert into public.student_profiles(user_id) values (p_user) on conflict do nothing; end if;
    perform private.notify(p_user, 'account', 'Your role was updated', 'You now have the ' || p_role || ' role on Taalif NG.', '/dashboard');
  else
    delete from public.user_roles where user_id = p_user and role = p_role;
  end if;
end $$;
create or replace function public.admin_set_status(p_user uuid, p_status text) returns void language plpgsql security definer set search_path = public as $$
begin
  if not private.is_admin() then raise exception 'Not allowed'; end if;
  if p_status not in ('active','suspended') then raise exception 'Unknown status'; end if;
  if p_user = (select auth.uid()) then raise exception 'You cannot change your own status'; end if;
  if exists (select 1 from public.user_roles where user_id = p_user and role in ('admin','super_admin')) and not private.is_super_admin() then raise exception 'Only a super administrator can change administrator accounts'; end if;
  update public.profiles set status = p_status where id = p_user;
  perform private.audit('set_status', 'profiles', p_user::text, jsonb_build_object('status', p_status));
end $$;
create or replace function public.assign_counsellor(p_student uuid, p_counsellor uuid) returns void language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if not private.is_admin() then raise exception 'Not allowed'; end if;
  if not exists (select 1 from public.counsellors where user_id = p_counsellor and is_active) then raise exception 'Counsellor is not available'; end if;
  select count(*) into n from public.counsellor_assignments where counsellor_id = p_counsellor and status = 'active';
  if n >= (select max_students from public.counsellors where user_id = p_counsellor) then raise exception 'This counsellor has reached the maximum number of students'; end if;
  update public.counsellor_assignments set status = 'ended', ended_at = now() where student_id = p_student and status = 'active';
  insert into public.counsellor_assignments(counsellor_id, student_id) values (p_counsellor, p_student);
  perform private.notify(p_student, 'counselling', 'A counsellor has been assigned to you', 'You can now request counselling sessions.', '/student');
  perform private.notify(p_counsellor, 'counselling', 'New student assigned', 'A new student has been assigned to you.', '/counsellor');
end $$;
create or replace function public.request_parent_link(p_student_email text, p_relationship text default 'Parent') returns void language plpgsql security definer set search_path = public as $$
declare sid uuid;
begin
  if not private.has_any_role(array['parent']) then raise exception 'Only parent or guardian accounts can request a link'; end if;
  select p.id into sid from public.profiles p join public.user_roles r on r.user_id = p.id and r.role = 'student' where lower(p.email) = lower(btrim(p_student_email)) limit 1;
  if sid is not null and sid <> (select auth.uid()) then
    insert into public.parent_guardian_links(parent_id, student_id, relationship) values ((select auth.uid()), sid, coalesce(nullif(p_relationship,''),'Parent')) on conflict (parent_id, student_id) do nothing;
    perform private.notify(sid, 'consent', 'A parent or guardian asked to view your progress', 'Open your settings to approve or decline.', '/student/settings');
  end if;
end $$;
create or replace function public.admin_stats() returns jsonb language plpgsql stable security definer set search_path = public as $$
declare r jsonb;
begin
  if not private.is_admin() then raise exception 'Not allowed'; end if;
  select jsonb_build_object(
    'students', (select count(*) from public.user_roles where role = 'student'),
    'parents', (select count(*) from public.user_roles where role = 'parent'),
    'counsellors', (select count(*) from public.counsellors where is_active),
    'representatives', (select count(*) from public.user_roles where role = 'representative'),
    'suspended', (select count(*) from public.profiles where status = 'suspended'),
    'profiled', (select count(*) from public.student_profiles where profile_stage <> 'registered'),
    'unassigned', (select count(*) from public.user_roles ur where ur.role = 'student' and not exists (select 1 from public.counsellor_assignments a where a.student_id = ur.user_id and a.status = 'active')),
    'by_state', coalesce((select jsonb_agg(jsonb_build_object('state', s.state, 'count', s.c) order by s.c desc) from (select state, count(*) c from public.student_profiles where coalesce(state,'') <> '' group by state order by count(*) desc limit 10) s), '[]'::jsonb),
    'by_year', coalesce((select jsonb_agg(jsonb_build_object('year', y.completion_year, 'count', y.c) order by y.completion_year) from (select completion_year, count(*) c from public.student_profiles where completion_year is not null group by completion_year) y), '[]'::jsonb)
  ) into r;
  return r;
end $$;
revoke execute on function public.admin_set_role(uuid,text,boolean), public.admin_set_status(uuid,text), public.assign_counsellor(uuid,uuid), public.request_parent_link(text,text), public.admin_stats() from public, anon;
grant execute on function public.admin_set_role(uuid,text,boolean), public.admin_set_status(uuid,text), public.assign_counsellor(uuid,uuid), public.request_parent_link(text,text), public.admin_stats() to authenticated;

-- ---------- 6. Row Level Security ----------
alter table public.student_profiles enable row level security; alter table public.academic_backgrounds enable row level security;
alter table public.parent_guardian_links enable row level security; alter table public.consent_records enable row level security;
alter table public.audit_logs enable row level security; alter table public.platform_settings enable row level security;
alter table public.notifications enable row level security; alter table public.notification_preferences enable row level security;
alter table public.announcements enable row level security; alter table public.support_tickets enable row level security;
alter table public.support_replies enable row level security; alter table public.contact_messages enable row level security;
alter table public.counsellors enable row level security; alter table public.counsellor_assignments enable row level security;

-- profiles (replace legacy policies)
drop policy if exists profiles_own on public.profiles; drop policy if exists profiles_admin_read on public.profiles; drop policy if exists profiles_staff_read on public.profiles;
create policy profiles_self_select on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy profiles_admin_select on public.profiles for select to authenticated using (private.is_admin());
create policy profiles_linked_select on public.profiles for select to authenticated using (private.is_my_student(id) or private.is_my_child(id) or private.is_my_counsellor(id));
create policy profiles_self_update on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- user_roles: read only; all changes go through admin_set_role()
drop policy if exists roles_admin_write on public.user_roles; drop policy if exists roles_read on public.user_roles;
create policy roles_read on public.user_roles for select to authenticated using (user_id = (select auth.uid()) or private.is_admin());

create policy sp_self_select on public.student_profiles for select to authenticated using (user_id = (select auth.uid()));
create policy sp_self_update on public.student_profiles for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy sp_staff_select on public.student_profiles for select to authenticated using (private.is_admin() or private.is_my_student(user_id) or private.is_my_child(user_id));

create policy ab_self_all on public.academic_backgrounds for all to authenticated using (student_id = (select auth.uid())) with check (student_id = (select auth.uid()));
create policy ab_staff_select on public.academic_backgrounds for select to authenticated using (private.is_admin() or private.is_my_student(student_id) or private.is_my_child(student_id));

create policy pgl_select on public.parent_guardian_links for select to authenticated using (parent_id = (select auth.uid()) or student_id = (select auth.uid()) or private.is_admin());
create policy pgl_student_update on public.parent_guardian_links for update to authenticated using (student_id = (select auth.uid())) with check (student_id = (select auth.uid()));

create policy consent_self_select on public.consent_records for select to authenticated using (user_id = (select auth.uid()) or private.is_admin());
create policy consent_self_insert on public.consent_records for insert to authenticated with check (user_id = (select auth.uid()));

create policy audit_admin_select on public.audit_logs for select to authenticated using (private.is_admin());

create policy settings_public_select on public.platform_settings for select to anon using (is_public);
create policy settings_auth_select on public.platform_settings for select to authenticated using (is_public or private.is_admin());
create policy settings_super_insert on public.platform_settings for insert to authenticated with check (private.is_super_admin());
create policy settings_super_update on public.platform_settings for update to authenticated using (private.is_super_admin()) with check (private.is_super_admin());
create policy settings_super_delete on public.platform_settings for delete to authenticated using (private.is_super_admin());

create policy notif_self_select on public.notifications for select to authenticated using (user_id = (select auth.uid()));
create policy notif_self_update on public.notifications for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy notif_self_delete on public.notifications for delete to authenticated using (user_id = (select auth.uid()));
create policy nprefs_self_select on public.notification_preferences for select to authenticated using (user_id = (select auth.uid()));
create policy nprefs_self_insert on public.notification_preferences for insert to authenticated with check (user_id = (select auth.uid()));
create policy nprefs_self_update on public.notification_preferences for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy ann_public_select on public.announcements for select to anon using (status = 'published' and 'public' = any(audience) and (expires_at is null or expires_at > now()));
create policy ann_auth_select on public.announcements for select to authenticated using (private.is_admin() or (status = 'published' and (expires_at is null or expires_at > now()) and (audience && array['all','public'] or audience && private.my_roles())));
create policy ann_admin_insert on public.announcements for insert to authenticated with check (private.is_admin() and status in ('draft','under_review'));
create policy ann_admin_update on public.announcements for update to authenticated using (private.is_admin()) with check (private.is_admin());
create policy ann_admin_delete on public.announcements for delete to authenticated using (private.is_admin());

create policy tickets_select on public.support_tickets for select to authenticated using (user_id = (select auth.uid()) or private.is_admin());
create policy tickets_insert on public.support_tickets for insert to authenticated with check (user_id = (select auth.uid()) and status = 'open' and assigned_to is null);
create policy tickets_admin_update on public.support_tickets for update to authenticated using (private.is_admin()) with check (private.is_admin());
create policy replies_select on public.support_replies for select to authenticated using (private.is_admin() or exists (select 1 from public.support_tickets t where t.id = ticket_id and t.user_id = (select auth.uid())));
create policy replies_insert on public.support_replies for insert to authenticated with check (author_id = (select auth.uid()) and (private.is_admin() or exists (select 1 from public.support_tickets t where t.id = ticket_id and t.user_id = (select auth.uid()))));

create policy contact_insert_anon on public.contact_messages for insert to anon with check (status = 'new');
create policy contact_insert_auth on public.contact_messages for insert to authenticated with check (status = 'new');
create policy contact_admin_select on public.contact_messages for select to authenticated using (private.is_admin());
create policy contact_admin_update on public.contact_messages for update to authenticated using (private.is_admin()) with check (private.is_admin());

create policy counsellors_select on public.counsellors for select to authenticated using (is_active or private.is_admin() or user_id = (select auth.uid()));
create policy counsellors_admin_update on public.counsellors for update to authenticated using (private.is_admin()) with check (private.is_admin());
create policy assignments_select on public.counsellor_assignments for select to authenticated using (counsellor_id = (select auth.uid()) or student_id = (select auth.uid()) or private.is_admin());

-- ---------- 7. Least-privilege grants ----------
alter default privileges in schema public revoke all on tables from anon, authenticated;
revoke insert, update, delete on public.profiles, public.user_roles from authenticated;
grant select on public.platform_settings, public.announcements to anon;
grant insert on public.contact_messages to anon;
grant select on public.profiles, public.user_roles, public.audit_logs, public.counsellor_assignments, public.counsellors, public.support_replies to authenticated;
grant update (full_name, phone, avatar_url, preferred_contact, must_change) on public.profiles to authenticated;
grant select on public.student_profiles to authenticated;
grant update (date_of_birth, state, lga, secondary_school, completion_year, exam_status, favourite_subjects, strongest_subjects, weakest_subjects, interests, learning_preferences, aspirations, financial_considerations, preferred_locations) on public.student_profiles to authenticated;
grant select, insert, update, delete on public.academic_backgrounds to authenticated;
grant select on public.parent_guardian_links to authenticated;
grant update (status, student_consent) on public.parent_guardian_links to authenticated;
grant select, insert on public.consent_records to authenticated;
grant select, insert, update, delete on public.platform_settings to authenticated;
grant select, delete on public.notifications to authenticated;
grant update (read_at) on public.notifications to authenticated;
grant select, insert, update on public.notification_preferences to authenticated;
grant select, insert, update, delete on public.announcements to authenticated;
grant select, insert on public.support_tickets, public.contact_messages, public.support_replies to authenticated;
grant update (status, priority, assigned_to) on public.support_tickets to authenticated;
grant update (status) on public.contact_messages to authenticated;
grant update (specialisation, bio, max_students, is_active) on public.counsellors to authenticated;
grant usage on all sequences in schema public to anon, authenticated;

-- ---------- 8. Defaults and data fix-ups ----------
insert into public.platform_settings(key, value, is_public, description) values
 ('site_name', '"Taalif NG"', true, 'Public organisation name'),
 ('tagline', '"Discover Your Potential. Navigate Your Future."', true, 'Public tagline'),
 ('registration_number', '"RC 9893040"', true, 'Corporate registration number shown on the website'),
 ('contact_email', 'null', true, 'Public contact email'),
 ('contact_phone', 'null', true, 'Public contact phone'),
 ('whatsapp', 'null', true, 'Public WhatsApp number (digits with country code)'),
 ('address', 'null', true, 'Office address'),
 ('social_links', '{}', true, 'Social media links (facebook, instagram, x, linkedin, youtube)'),
 ('registrations_open', 'true', true, 'Whether new student registration is open'),
 ('maintenance_mode', 'false', true, 'Shows a maintenance notice when true')
on conflict (key) do nothing;

-- backfill profiles, roles and student rows for accounts that pre-date this migration
insert into public.profiles(id, full_name, email) select id, coalesce(raw_user_meta_data->>'full_name',''), email from auth.users on conflict (id) do nothing;
insert into public.notification_preferences(user_id) select id from public.profiles on conflict do nothing;
insert into public.user_roles(user_id, role) select id, 'student' from public.profiles where id not in (select user_id from public.user_roles) on conflict do nothing;
insert into public.user_roles(user_id, role) select user_id, 'super_admin' from public.user_roles where role = 'admin' on conflict do nothing;
insert into public.user_roles(user_id, role) select user_id, 'student' from public.user_roles where role in ('admin','super_admin') on conflict do nothing;
insert into public.student_profiles(user_id) select user_id from public.user_roles where role = 'student' on conflict do nothing;

-- Attach the sign-up trigger (function defined in section 4)
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();
