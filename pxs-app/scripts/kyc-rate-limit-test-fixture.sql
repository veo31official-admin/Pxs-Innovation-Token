-- Disposable PostgreSQL fixture for the KYC rate-limit migration CI test.
do $$
begin
  if not exists (select 1 from pg_roles where rolname = 'anon') then create role anon nologin; end if;
  if not exists (select 1 from pg_roles where rolname = 'authenticated') then create role authenticated nologin; end if;
  if not exists (select 1 from pg_roles where rolname = 'service_role') then create role service_role nologin; end if;
end $$;

create schema if not exists private;
create table private.pxs_api_rate_limits (
  user_id uuid not null,
  action text not null,
  window_started_at timestamptz not null,
  request_count integer not null,
  primary key (user_id, action)
);
