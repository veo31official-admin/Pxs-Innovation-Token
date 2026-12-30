-- Owner/admin-only Job Fair review audit trail and atomic status transition.
create table if not exists public.pxs_job_application_review_audit (
  id uuid primary key default gen_random_uuid(),
  application_id uuid,
  reference_code text not null,
  actor_id uuid not null references auth.users(id) on delete restrict,
  previous_status text not null,
  new_status text not null,
  reason text not null check (length(trim(reason)) between 5 and 500),
  created_at timestamptz not null default now()
);
create index if not exists pxs_job_application_review_audit_application_idx
  on public.pxs_job_application_review_audit(application_id, created_at desc);
alter table public.pxs_job_application_review_audit enable row level security;
revoke all on public.pxs_job_application_review_audit from public, anon, authenticated;
grant select, insert on public.pxs_job_application_review_audit to service_role;

create or replace function public.pxs_admin_review_job_application(
  p_actor_id uuid,
  p_application_id uuid,
  p_new_status text,
  p_reason text
) returns table(application_id uuid, reference_code text, previous_status text, new_status text, reviewed_at timestamptz)
language plpgsql
security definer
set search_path = pg_catalog, public, auth
as $function$
declare
  v_old text;
  v_ref text;
  v_now timestamptz := clock_timestamp();
begin
  if p_actor_id is null or not exists (
    select 1 from public.admin_roles ar
    where ar.user_id = p_actor_id and ar.role in ('owner','admin')
  ) then
    raise exception 'Administrator access required' using errcode = '42501';
  end if;
  if p_new_status not in ('in_review','shortlisted','closed') then
    raise exception 'Invalid review status';
  end if;
  if p_reason is null or length(trim(p_reason)) < 5 or length(trim(p_reason)) > 500 then
    raise exception 'A review reason of 5 to 500 characters is required';
  end if;

  select a.status, a.reference_code into v_old, v_ref
  from public.pxs_job_applications a
  where a.id = p_application_id
  for update;
  if not found then raise exception 'Job application not found' using errcode='P0002'; end if;
  if not (
    (v_old = 'submitted' and p_new_status in ('in_review','shortlisted','closed')) or
    (v_old = 'in_review' and p_new_status in ('shortlisted','closed')) or
    (v_old = 'shortlisted' and p_new_status = 'closed')
  ) then
    raise exception 'Invalid status transition from % to %', v_old, p_new_status using errcode='P0001';
  end if;

  update public.pxs_job_applications
  set status = p_new_status
  where id = p_application_id;

  insert into public.pxs_job_application_review_audit
    (application_id, reference_code, actor_id, previous_status, new_status, reason, created_at)
  values
    (p_application_id, v_ref, p_actor_id, v_old, p_new_status, trim(p_reason), v_now);

  return query select p_application_id, v_ref, v_old, p_new_status, v_now;
end;
$function$;
revoke all on function public.pxs_admin_review_job_application(uuid,uuid,text,text) from public, anon, authenticated;
grant execute on function public.pxs_admin_review_job_application(uuid,uuid,text,text) to service_role;
