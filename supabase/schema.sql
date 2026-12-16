-- Taalif NG | Supabase schema. Run once in the SQL editor of a DEDICATED Supabase project.
-- Tables, row-level security and grants for: profiles, roles, applications, counselling bookings, messages, saved resources, Course Match results.

create table public.profiles(
  id uuid primary key references auth.users on delete cascade,
  full_name text, phone text, created_at timestamptz not null default now());

create table public.user_roles(
  user_id uuid not null references auth.users on delete cascade,
  role text not null check (role in ('learner','tutor','counsellor','institution','sponsor','admin')),
  primary key (user_id, role));

create table public.applications(
  id bigint generated always as identity primary key,
  ref text not null unique,
  user_id uuid references auth.users on delete set null,
  name text not null check (char_length(name) between 1 and 120),
  email text not null check (char_length(email) between 3 and 200),
  phone text check (char_length(phone) <= 40),
  applicant_type text, programme text not null,
  status text not null default 'Submitted' check (status in ('Submitted','Under review','Approved','Rejected','Waitlisted')),
  created_at timestamptz not null default now());

create table public.bookings(
  id bigint generated always as identity primary key,
  ref text not null unique,
  user_id uuid references auth.users on delete set null,
  name text not null check (char_length(name) between 1 and 120),
  email text not null check (char_length(email) between 3 and 200),
  phone text check (char_length(phone) <= 40),
  type text, mode text, preferred_date date,
  message text check (char_length(message) <= 2000),
  status text not null default 'Requested' check (status in ('Requested','Confirmed','Completed')),
  created_at timestamptz not null default now());

create table public.messages(
  id bigint generated always as identity primary key,
  name text not null check (char_length(name) between 1 and 120),
  email text not null check (char_length(email) between 3 and 200),
  role text, message text not null check (char_length(message) between 1 and 3000),
  created_at timestamptz not null default now());

create table public.saved_resources(
  user_id uuid not null references auth.users on delete cascade,
  resource_id text not null, primary key (user_id, resource_id));

create table public.match_results(
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users on delete cascade,
  top jsonb not null, created_at timestamptz not null default now());

create schema if not exists private;
grant usage on schema private to authenticated;
create or replace function private.has_role(r text) returns boolean
language sql stable security definer set search_path = public as
$$ select exists(select 1 from public.user_roles where user_id = auth.uid() and role = r) $$;
revoke execute on function private.has_role(text) from public, anon;
grant execute on function private.has_role(text) to authenticated;

alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.applications enable row level security;
alter table public.bookings enable row level security;
alter table public.messages enable row level security;
alter table public.saved_resources enable row level security;
alter table public.match_results enable row level security;

create policy profiles_own on public.profiles for all to authenticated using (id = auth.uid()) with check (id = auth.uid());
create policy profiles_admin_read on public.profiles for select to authenticated using (private.has_role('admin'));

create policy roles_read on public.user_roles for select to authenticated using (user_id = auth.uid() or private.has_role('admin'));
create policy roles_admin_write on public.user_roles for all to authenticated using (private.has_role('admin')) with check (private.has_role('admin'));

create policy apps_insert on public.applications for insert to anon, authenticated
  with check (status = 'Submitted' and (user_id is null or user_id = auth.uid()));
create policy apps_read on public.applications for select to authenticated
  using (user_id = auth.uid() or lower(email) = lower(auth.jwt() ->> 'email') or private.has_role('admin'));
create policy apps_admin_update on public.applications for update to authenticated
  using (private.has_role('admin')) with check (private.has_role('admin'));

create policy book_insert on public.bookings for insert to anon, authenticated
  with check (status = 'Requested' and (user_id is null or user_id = auth.uid()));
create policy book_read on public.bookings for select to authenticated
  using (user_id = auth.uid() or lower(email) = lower(auth.jwt() ->> 'email') or private.has_role('admin') or private.has_role('counsellor'));
create policy book_staff_update on public.bookings for update to authenticated
  using (private.has_role('admin') or private.has_role('counsellor')) with check (private.has_role('admin') or private.has_role('counsellor'));

create policy msg_insert on public.messages for insert to anon, authenticated with check (true);
create policy msg_admin_read on public.messages for select to authenticated using (private.has_role('admin'));

create policy saved_own on public.saved_resources for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy match_own on public.match_results for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

grant insert on public.applications, public.bookings, public.messages to anon;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage on all sequences in schema public to anon, authenticated;

-- After you create your own account on the site, make yourself the first administrator:
-- insert into public.user_roles(user_id, role) select id, 'admin' from auth.users where email = 'YOUR_EMAIL_HERE';

-- ===== Programmes and events (admin-created, with seat counting) =====
create table public.events(
  id bigint generated always as identity primary key,
  slug text not null unique,
  title text not null check (char_length(title) between 3 and 160),
  description text check (char_length(description) <= 3000),
  audience text not null default 'Both' check (audience in ('Educators','Students','Both')),
  mode text not null default 'In person' check (mode in ('In person','Online','Hybrid')),
  location text, starts_at timestamptz,
  fee_ngn numeric(12,2) not null default 0 check (fee_ngn >= 0),
  sponsored boolean not null default false,
  capacity integer not null check (capacity > 0),
  registered integer not null default 0 check (registered >= 0),
  status text not null default 'open' check (status in ('draft','open','full','closed')),
  image_url text, payment_info text,
  fields jsonb not null default '[]'::jsonb,
  created_by uuid default auth.uid() references auth.users on delete set null,
  created_at timestamptz not null default now(),
  check (registered <= capacity));

create table public.registrations(
  id bigint generated always as identity primary key,
  event_id bigint not null references public.events on delete cascade,
  ref text not null unique,
  name text not null check (char_length(name) between 1 and 120),
  email text not null check (char_length(email) between 3 and 200),
  phone text check (char_length(phone) <= 40),
  answers jsonb not null default '{}'::jsonb,
  payment_status text not null default 'pending' check (payment_status in ('free','pending','paid')),
  created_at timestamptz not null default now());
create unique index registrations_event_email on public.registrations(event_id, lower(email));
create index registrations_event on public.registrations(event_id);

alter table public.events enable row level security;
alter table public.registrations enable row level security;

create policy events_public_read on public.events for select to anon, authenticated using (status in ('open','full'));
create policy events_admin_all on public.events for all to authenticated using (private.has_role('admin')) with check (private.has_role('admin'));
create policy reg_insert on public.registrations for insert to anon, authenticated
  with check (exists (select 1 from public.events e where e.id = event_id and e.status = 'open'));
create policy reg_admin_all on public.registrations for all to authenticated using (private.has_role('admin')) with check (private.has_role('admin'));
create policy reg_own_read on public.registrations for select to authenticated using (lower(email) = lower(auth.jwt() ->> 'email'));

create or replace function public.registrations_guard() returns trigger
language plpgsql security definer set search_path = public as $$
declare e public.events%rowtype;
begin
  select * into e from public.events where id = new.event_id for update;
  if not found or e.status <> 'open' or e.registered >= e.capacity then
    raise exception 'This programme is fully booked or closed';
  end if;
  update public.events set registered = registered + 1,
    status = case when registered + 1 >= capacity then 'full' else status end
  where id = new.event_id;
  return new;
end $$;
create or replace function public.registrations_release() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update public.events set registered = greatest(registered - 1, 0),
    status = case when status = 'full' then 'open' else status end
  where id = old.event_id;
  return old;
end $$;
revoke execute on function public.registrations_guard() from public, anon, authenticated;
revoke execute on function public.registrations_release() from public, anon, authenticated;
create trigger trg_reg_guard before insert on public.registrations for each row execute function public.registrations_guard();
create trigger trg_reg_release after delete on public.registrations for each row execute function public.registrations_release();

grant select on public.events to anon;
grant insert on public.registrations to anon;
grant select, insert, update, delete on public.events, public.registrations to authenticated;
grant usage on all sequences in schema public to anon, authenticated;

-- ===== Resource library (admin-managed) and payment columns =====
create table public.resources(
  id bigint generated always as identity primary key,
  title text not null check (char_length(title) between 3 and 160),
  type text not null default 'Guide',
  category text not null default 'Other',
  audience text not null default 'Everyone' check (audience in ('Students','Educators','Everyone')),
  description text check (char_length(description) <= 500),
  body text check (char_length(body) <= 20000),
  link text check (link is null or link ~* '^https?://'),
  published boolean not null default true,
  created_by uuid default auth.uid() references auth.users on delete set null,
  created_at timestamptz not null default now(),
  check (body is not null or link is not null));
alter table public.resources enable row level security;
create policy resources_public_read on public.resources for select to anon, authenticated using (published);
create policy resources_admin_all on public.resources for all to authenticated using (private.has_role('admin')) with check (private.has_role('admin'));
grant select on public.resources to anon;
grant select, insert, update, delete on public.resources to authenticated;
grant usage on all sequences in schema public to anon, authenticated;
alter table public.registrations add column paystack_reference text, add column amount_paid numeric(12,2);

-- ===== Roles, announcements, gallery, assignments and file storage =====
alter table public.profiles add column email text, add column must_change boolean not null default false;
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles(id, full_name, email) values (new.id, coalesce(new.raw_user_meta_data->>'full_name',''), new.email) on conflict (id) do nothing;
  return new;
end $$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();
create or replace function private.is_staff() returns boolean language sql stable security definer set search_path = public as
$$ select exists(select 1 from public.user_roles where user_id = auth.uid() and role in ('admin','tutor')) $$;
revoke execute on function private.is_staff() from public, anon;
grant execute on function private.is_staff() to authenticated;
create policy profiles_staff_read on public.profiles for select to authenticated using (private.is_staff());

create table public.announcements(id bigint generated always as identity primary key, message text not null check (char_length(message) between 3 and 240), link text check (link is null or link ~* '^(https?://|#)'), tone text not null default 'info' check (tone in ('info','success','warning')), active boolean not null default true, ends_at timestamptz, created_at timestamptz not null default now());
alter table public.announcements enable row level security;
create policy ann_public_read on public.announcements for select to anon, authenticated using (active and (ends_at is null or ends_at > now()));
create policy ann_admin_all on public.announcements for all to authenticated using (private.has_role('admin')) with check (private.has_role('admin'));

create table public.gallery(id bigint generated always as identity primary key, title text not null check (char_length(title) between 2 and 120), caption text check (char_length(caption) <= 300), image_url text not null check (image_url ~* '^https?://'), storage_path text, published boolean not null default true, created_at timestamptz not null default now());
alter table public.gallery enable row level security;
create policy gal_public_read on public.gallery for select to anon, authenticated using (published);
create policy gal_admin_all on public.gallery for all to authenticated using (private.has_role('admin')) with check (private.has_role('admin'));

create table public.assignments(id bigint generated always as identity primary key, title text not null check (char_length(title) between 3 and 160), instructions text check (char_length(instructions) <= 5000), due_at timestamptz, max_score integer not null default 100 check (max_score between 1 and 1000), published boolean not null default true, created_by uuid default auth.uid() references auth.users on delete set null, created_at timestamptz not null default now());
create table public.submissions(id bigint generated always as identity primary key, assignment_id bigint not null references public.assignments on delete cascade, user_id uuid not null default auth.uid() references auth.users on delete cascade, answer text check (char_length(answer) <= 10000), file_path text, submitted_at timestamptz not null default now(), score numeric(6,2), feedback text check (char_length(feedback) <= 2000), graded_by uuid references auth.users on delete set null, graded_at timestamptz, unique (assignment_id, user_id), check (answer is not null or file_path is not null));
alter table public.assignments enable row level security;
alter table public.submissions enable row level security;
create policy asg_read on public.assignments for select to authenticated using (published or private.is_staff());
create policy asg_staff_write on public.assignments for all to authenticated using (private.is_staff()) with check (private.is_staff());
create policy sub_insert on public.submissions for insert to authenticated with check (user_id = auth.uid() and score is null and graded_at is null and exists (select 1 from public.assignments a where a.id = assignment_id and a.published and (a.due_at is null or a.due_at > now())));
create policy sub_update_own on public.submissions for update to authenticated using (user_id = auth.uid() and graded_at is null) with check (user_id = auth.uid() and score is null and feedback is null and graded_by is null and graded_at is null and exists (select 1 from public.assignments a where a.id = assignment_id and a.published and (a.due_at is null or a.due_at > now())));
create policy sub_read on public.submissions for select to authenticated using (user_id = auth.uid() or private.is_staff());
create policy sub_staff_update on public.submissions for update to authenticated using (private.is_staff()) with check (private.is_staff());

grant select on public.announcements, public.gallery to anon;
grant select, insert, update, delete on public.announcements, public.gallery, public.assignments, public.submissions to authenticated;
grant usage on all sequences in schema public to anon, authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
 ('gallery','gallery',true,5242880,array['image/jpeg','image/png','image/webp']),
 ('submissions','submissions',false,5242880,array['application/pdf','image/jpeg','image/png','text/plain','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document'])
on conflict (id) do nothing;
create policy gallery_admin_insert on storage.objects for insert to authenticated with check (bucket_id = 'gallery' and private.has_role('admin'));
create policy gallery_admin_delete on storage.objects for delete to authenticated using (bucket_id = 'gallery' and private.has_role('admin'));
create policy subfiles_insert on storage.objects for insert to authenticated with check (bucket_id = 'submissions' and (storage.foldername(name))[1] = auth.uid()::text);
create policy subfiles_read on storage.objects for select to authenticated using (bucket_id = 'submissions' and ((storage.foldername(name))[1] = auth.uid()::text or private.is_staff()));

-- ===== Least-privilege table grants (run after all tables exist) =====
revoke all on all tables in schema public from anon, authenticated;
alter default privileges in schema public revoke all on tables from anon, authenticated;
grant select on public.events, public.gallery, public.announcements, public.resources to anon;
grant insert on public.applications, public.bookings, public.messages, public.registrations to anon;
grant select, insert, update on public.profiles to authenticated;
grant select, insert, delete on public.user_roles to authenticated;
grant select, insert, update on public.applications, public.bookings to authenticated;
grant select, insert on public.messages to authenticated;
grant select, insert, update, delete on public.events, public.registrations, public.resources, public.gallery, public.announcements, public.assignments, public.saved_resources, public.match_results to authenticated;
grant select, insert, update on public.submissions to authenticated;
grant usage on all sequences in schema public to anon, authenticated;

-- ===== Performance tuning: evaluate auth.uid()/auth.jwt() once per query, and index foreign keys =====
drop policy profiles_own on public.profiles;
create policy profiles_own on public.profiles for all to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
drop policy roles_read on public.user_roles;
create policy roles_read on public.user_roles for select to authenticated using (user_id = (select auth.uid()) or private.has_role('admin'));
drop policy apps_insert on public.applications;
create policy apps_insert on public.applications for insert to anon, authenticated with check (status = 'Submitted' and (user_id is null or user_id = (select auth.uid())));
drop policy apps_read on public.applications;
create policy apps_read on public.applications for select to authenticated using (user_id = (select auth.uid()) or lower(email) = lower(((select auth.jwt()) ->> 'email')) or private.has_role('admin'));
drop policy book_insert on public.bookings;
create policy book_insert on public.bookings for insert to anon, authenticated with check (status = 'Requested' and (user_id is null or user_id = (select auth.uid())));
drop policy book_read on public.bookings;
create policy book_read on public.bookings for select to authenticated using (user_id = (select auth.uid()) or lower(email) = lower(((select auth.jwt()) ->> 'email')) or private.has_role('admin') or private.has_role('counsellor'));
drop policy reg_own_read on public.registrations;
create policy reg_own_read on public.registrations for select to authenticated using (lower(email) = lower(((select auth.jwt()) ->> 'email')));
drop policy saved_own on public.saved_resources;
create policy saved_own on public.saved_resources for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy match_own on public.match_results;
create policy match_own on public.match_results for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy sub_insert on public.submissions;
create policy sub_insert on public.submissions for insert to authenticated with check (user_id = (select auth.uid()) and score is null and graded_at is null and exists (select 1 from public.assignments a where a.id = assignment_id and a.published and (a.due_at is null or a.due_at > now())));
drop policy sub_update_own on public.submissions;
create policy sub_update_own on public.submissions for update to authenticated using (user_id = (select auth.uid()) and graded_at is null) with check (user_id = (select auth.uid()) and score is null and feedback is null and graded_by is null and graded_at is null and exists (select 1 from public.assignments a where a.id = assignment_id and a.published and (a.due_at is null or a.due_at > now())));
drop policy sub_read on public.submissions;
create policy sub_read on public.submissions for select to authenticated using (user_id = (select auth.uid()) or private.is_staff());
create index if not exists applications_user_id_idx on public.applications(user_id);
create index if not exists assignments_created_by_idx on public.assignments(created_by);
create index if not exists bookings_user_id_idx on public.bookings(user_id);
create index if not exists events_created_by_idx on public.events(created_by);
create index if not exists match_results_user_id_idx on public.match_results(user_id);
create index if not exists resources_created_by_idx on public.resources(created_by);
create index if not exists submissions_user_id_idx on public.submissions(user_id);
create index if not exists submissions_graded_by_idx on public.submissions(graded_by);

-- ===== Grants with checklist-gated approval =====
create table public.grants(
  id bigint generated always as identity primary key,
  slug text not null unique,
  title text not null check (char_length(title) between 3 and 160),
  description text check (char_length(description) <= 3000),
  eligibility text check (char_length(eligibility) <= 3000),
  amount_ngn numeric(14,2) not null default 0 check (amount_ngn >= 0),
  slots integer not null check (slots > 0),
  approved_count integer not null default 0 check (approved_count >= 0),
  deadline timestamptz,
  status text not null default 'draft' check (status in ('draft','open','closed')),
  created_by uuid default auth.uid() references auth.users on delete set null,
  created_at timestamptz not null default now(),
  check (approved_count <= slots));
create table public.grant_applications(
  id bigint generated always as identity primary key,
  grant_id bigint not null references public.grants on delete cascade,
  ref text not null unique,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  name text not null check (char_length(name) between 1 and 120),
  email text not null check (char_length(email) between 3 and 200),
  phone text check (char_length(phone) <= 40),
  school text check (char_length(school) <= 160),
  level text check (char_length(level) <= 60),
  statement text not null check (char_length(statement) between 50 and 4000),
  doc_path text,
  status text not null default 'Submitted' check (status in ('Submitted','Under review','Approved','Rejected','Waitlisted')),
  checks jsonb not null default '{}'::jsonb,
  review_note text check (char_length(review_note) <= 2000),
  reviewed_by uuid references auth.users on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  unique (grant_id, user_id),
  constraint approval_requires_checks check (status <> 'Approved' or (
    coalesce(checks->>'eligibility','') = 'true' and coalesce(checks->>'documents','') = 'true'
    and coalesce(checks->>'identity','') = 'true' and coalesce(checks->>'conflict','') = 'true')));
create index grant_applications_grant_idx on public.grant_applications(grant_id);
create index grants_created_by_idx on public.grants(created_by);
create index grant_applications_reviewed_by_idx on public.grant_applications(reviewed_by);
alter table public.grants enable row level security;
alter table public.grant_applications enable row level security;
create policy grants_public_read on public.grants for select to anon, authenticated using (status = 'open');
create policy grants_admin_all on public.grants for all to authenticated using (private.has_role('admin')) with check (private.has_role('admin'));
create policy gapps_insert on public.grant_applications for insert to authenticated
  with check (user_id = (select auth.uid()) and status = 'Submitted' and checks = '{}'::jsonb and review_note is null
    and exists (select 1 from public.grants g where g.id = grant_id and g.status = 'open' and (g.deadline is null or g.deadline > now())));
create policy gapps_read on public.grant_applications for select to authenticated using (user_id = (select auth.uid()) or private.has_role('admin'));
create policy gapps_admin_update on public.grant_applications for update to authenticated using (private.has_role('admin')) with check (private.has_role('admin'));
create or replace function public.grant_guard() returns trigger language plpgsql security definer set search_path = public as $$
declare g public.grants%rowtype;
begin
  new.reviewed_by := auth.uid(); new.reviewed_at := now();
  if new.status is distinct from old.status then
    if new.status = 'Rejected' and coalesce(btrim(new.review_note), '') = '' then raise exception 'Please give a reason for rejecting this application'; end if;
    if new.status = 'Approved' then
      select * into g from public.grants where id = new.grant_id for update;
      if g.approved_count >= g.slots then raise exception 'All funded places for this grant are already taken'; end if;
    end if;
  end if;
  return new;
end $$;
create or replace function public.grant_count() returns trigger language plpgsql security definer set search_path = public as $$
declare gid bigint := coalesce(new.grant_id, old.grant_id);
begin
  update public.grants set approved_count = (select count(*) from public.grant_applications where grant_id = gid and status = 'Approved') where id = gid;
  return coalesce(new, old);
end $$;
revoke execute on function public.grant_guard() from public, anon, authenticated;
revoke execute on function public.grant_count() from public, anon, authenticated;
create trigger trg_grant_guard before update on public.grant_applications for each row execute function public.grant_guard();
create trigger trg_grant_count after insert or update of status or delete on public.grant_applications for each row execute function public.grant_count();
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values ('grant-docs','grant-docs',false,5242880,array['application/pdf','image/jpeg','image/png']) on conflict (id) do nothing;
create policy gdocs_insert on storage.objects for insert to authenticated with check (bucket_id = 'grant-docs' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy gdocs_read on storage.objects for select to authenticated using (bucket_id = 'grant-docs' and ((storage.foldername(name))[1] = (select auth.uid())::text or private.has_role('admin')));
grant select on public.grants to anon;
grant select, insert, update, delete on public.grants to authenticated;
grant select, insert, update on public.grant_applications to authenticated;
grant usage on all sequences in schema public to anon, authenticated;

-- ===== Funder readiness: site content, enquiries and concerns =====
create table public.site_settings(key text primary key check (char_length(key) <= 60), value text check (char_length(value) <= 4000), updated_at timestamptz not null default now());
create table public.team_members(id bigint generated always as identity primary key, name text not null check (char_length(name) between 2 and 120), role_title text not null check (char_length(role_title) <= 120), grp text not null default 'Leadership' check (grp in ('Leadership','Board','Advisor','Staff')), bio text check (char_length(bio) <= 1200), photo_url text check (photo_url is null or photo_url ~* '^https?://'), sort integer not null default 0, published boolean not null default true, created_at timestamptz not null default now());
create table public.impact_stats(id bigint generated always as identity primary key, label text not null check (char_length(label) between 2 and 120), value text not null check (char_length(value) <= 40), note text check (char_length(note) <= 300), sort integer not null default 0, published boolean not null default true, created_at timestamptz not null default now());
create table public.partners(id bigint generated always as identity primary key, name text not null check (char_length(name) between 2 and 120), kind text not null default 'Partner' check (kind in ('Partner','Funder','Sponsor','Accreditor','Supporter')), url text check (url is null or url ~* '^https?://'), logo_url text check (logo_url is null or logo_url ~* '^https?://'), sort integer not null default 0, published boolean not null default true, created_at timestamptz not null default now());
create table public.site_documents(id bigint generated always as identity primary key, title text not null check (char_length(title) between 2 and 160), category text not null check (category in ('Registration','Annual report','Financial statement','Policy','Impact report','Other')), year integer check (year between 1990 and 2100), file_url text not null check (file_url ~* '^https?://'), storage_path text, published boolean not null default true, created_at timestamptz not null default now());
create table public.testimonials(id bigint generated always as identity primary key, quote text not null check (char_length(quote) between 10 and 600), author text not null check (char_length(author) <= 120), role_title text check (char_length(role_title) <= 120), published boolean not null default true, created_at timestamptz not null default now());
create table public.funder_enquiries(id bigint generated always as identity primary key, name text not null check (char_length(name) between 1 and 120), organisation text check (char_length(organisation) <= 160), email text not null check (char_length(email) between 3 and 200), phone text check (char_length(phone) <= 40), interest text check (char_length(interest) <= 80), message text check (char_length(message) <= 3000), status text not null default 'New' check (status in ('New','Contacted','Closed')), created_at timestamptz not null default now());
create table public.concerns(id bigint generated always as identity primary key, category text not null default 'Other' check (char_length(category) <= 60), message text not null check (char_length(message) between 10 and 4000), contact text check (char_length(contact) <= 200), status text not null default 'New' check (status in ('New','Reviewing','Closed')), created_at timestamptz not null default now());
alter table public.site_settings enable row level security; alter table public.team_members enable row level security; alter table public.impact_stats enable row level security; alter table public.partners enable row level security; alter table public.site_documents enable row level security; alter table public.testimonials enable row level security; alter table public.funder_enquiries enable row level security; alter table public.concerns enable row level security;
create policy settings_anon_read on public.site_settings for select to anon using (true);
create policy settings_auth_read on public.site_settings for select to authenticated using (true);
create policy settings_admin_ins on public.site_settings for insert to authenticated with check (private.has_role('admin'));
create policy settings_admin_upd on public.site_settings for update to authenticated using (private.has_role('admin')) with check (private.has_role('admin'));
create policy settings_admin_del on public.site_settings for delete to authenticated using (private.has_role('admin'));
-- the same five policy pattern for: team_members (team_*), impact_stats (impact_*), partners (partners_*), site_documents (docs_*), testimonials (quotes_*)
do $$
declare t record;
begin
  for t in select * from (values ('team_members','team'),('impact_stats','impact'),('partners','partners'),('site_documents','docs'),('testimonials','quotes')) as v(tbl,pfx) loop
    execute format('create policy %I_anon_read on public.%I for select to anon using (published)', t.pfx, t.tbl);
    execute format('create policy %I_auth_read on public.%I for select to authenticated using (published or private.has_role(''admin''))', t.pfx, t.tbl);
    execute format('create policy %I_admin_ins on public.%I for insert to authenticated with check (private.has_role(''admin''))', t.pfx, t.tbl);
    execute format('create policy %I_admin_upd on public.%I for update to authenticated using (private.has_role(''admin'')) with check (private.has_role(''admin''))', t.pfx, t.tbl);
    execute format('create policy %I_admin_del on public.%I for delete to authenticated using (private.has_role(''admin''))', t.pfx, t.tbl);
  end loop;
end $$;
create policy fenq_insert_anon on public.funder_enquiries for insert to anon with check (status = 'New');
create policy fenq_insert_auth on public.funder_enquiries for insert to authenticated with check (status = 'New');
create policy fenq_admin_read on public.funder_enquiries for select to authenticated using (private.has_role('admin'));
create policy fenq_admin_upd on public.funder_enquiries for update to authenticated using (private.has_role('admin')) with check (private.has_role('admin'));
create policy fenq_admin_del on public.funder_enquiries for delete to authenticated using (private.has_role('admin'));
create policy concerns_insert_anon on public.concerns for insert to anon with check (status = 'New');
create policy concerns_insert_auth on public.concerns for insert to authenticated with check (status = 'New');
create policy concerns_admin_read on public.concerns for select to authenticated using (private.has_role('admin'));
create policy concerns_admin_upd on public.concerns for update to authenticated using (private.has_role('admin')) with check (private.has_role('admin'));
create policy concerns_admin_del on public.concerns for delete to authenticated using (private.has_role('admin'));
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values ('site-files','site-files',true,8388608,array['image/jpeg','image/png','image/webp','application/pdf']) on conflict (id) do nothing;
create policy sitefiles_admin_insert on storage.objects for insert to authenticated with check (bucket_id = 'site-files' and private.has_role('admin'));
create policy sitefiles_admin_delete on storage.objects for delete to authenticated using (bucket_id = 'site-files' and private.has_role('admin'));
grant select on public.site_settings, public.team_members, public.impact_stats, public.partners, public.site_documents, public.testimonials to anon;
grant insert on public.funder_enquiries, public.concerns to anon;
grant select, insert, update, delete on public.site_settings, public.team_members, public.impact_stats, public.partners, public.site_documents, public.testimonials, public.funder_enquiries, public.concerns to authenticated;
grant usage on all sequences in schema public to anon, authenticated;
