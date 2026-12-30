-- Minimal Supabase-compatible objects for isolated PostgreSQL migration tests.
create role anon;
create role authenticated;

create schema auth;
create schema storage;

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

create function auth.uid() returns uuid
language sql stable
as $$ select null::uuid $$;

create function storage.foldername(name text) returns text[]
language sql immutable
as $$ select string_to_array(name, '/') $$;
