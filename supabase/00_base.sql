-- Taalif NG | Base tables for a fresh project. Run first.
create schema if not exists private;
grant usage on schema private to authenticated;

create table if not exists public.profiles(
  id uuid primary key references auth.users on delete cascade,
  full_name text, phone text, email text, must_change boolean not null default false,
  created_at timestamptz not null default now());

create table if not exists public.user_roles(
  user_id uuid not null references auth.users on delete cascade,
  role text not null,
  primary key (user_id, role));

alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
