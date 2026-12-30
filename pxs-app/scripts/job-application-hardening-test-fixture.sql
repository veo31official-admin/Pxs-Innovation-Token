-- Minimal Supabase-compatible objects for isolated PostgreSQL migration tests.
do $$
begin
  if not exists (select 1 from pg_roles where rolname = 'anon') then create role anon nologin; end if;
  if not exists (select 1 from pg_roles where rolname = 'authenticated') then create role authenticated nologin; end if;
end $$;

create schema if not exists auth;
create schema if not exists storage;

create table auth.users (
  id uuid primary key,
  email text
);
create table public.member_profiles (
  id uuid primary key references auth.users(id),
  uid_number text
);
create table storage.buckets (
  id text primary key,
  name text not null,
  public boolean not null,
  file_size_limit bigint,
  allowed_mime_types text[]
);
create table storage.objects (
  bucket_id text not null,
  name text not null,
  primary key (bucket_id, name)
);

create or replace function auth.uid() returns uuid
language sql stable
as $$ select null::uuid $$;

create or replace function storage.foldername(name text) returns text[]
language sql immutable
as $$ select string_to_array(name, '/') $$;
