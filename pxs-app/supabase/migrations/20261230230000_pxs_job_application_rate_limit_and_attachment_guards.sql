-- Harden PXS member job applications in Pxs-Users (Project A).
-- Additive migration: per-member submission throttle and strict attachment metadata validation.
-- Apply only after reviewing this migration in the target project.

create schema if not exists private authorization postgres;
revoke all on schema private from public, anon, authenticated;

create table if not exists private.pxs_job_application_rate_limits (
  user_id uuid not null,
  action text not null check (action = 'job_application_submit'),
  window_started_at timestamptz not null,
  request_count integer not null check (request_count > 0),
  primary key (user_id, action)
);

revoke all on private.pxs_job_application_rate_limits from public, anon, authenticated;

create or replace function private.pxs_consume_job_application_rate_limit(
  p_user_id uuid,
  p_action text,
  p_window_seconds integer,
  p_limit integer
) returns boolean
language plpgsql
security definer
set search_path = pg_catalog, private
as $$
declare
  v_count integer;
  v_now timestamptz := clock_timestamp();
begin
  if p_user_id is null
     or p_action is distinct from 'job_application_submit'
     or p_window_seconds is null or p_window_seconds < 1 or p_window_seconds > 86400
     or p_limit is null or p_limit < 1 or p_limit > 20 then
    raise exception 'Invalid rate limit parameters';
  end if;

  insert into private.pxs_job_application_rate_limits(user_id, action, window_started_at, request_count)
  values (p_user_id, p_action, v_now, 1)
  on conflict (user_id, action) do update
    set window_started_at = case
          when private.pxs_job_application_rate_limits.window_started_at
               <= v_now - make_interval(secs => p_window_seconds)
          then v_now
          else private.pxs_job_application_rate_limits.window_started_at
        end,
        request_count = case
          when private.pxs_job_application_rate_limits.window_started_at
               <= v_now - make_interval(secs => p_window_seconds)
          then 1
          else private.pxs_job_application_rate_limits.request_count + 1
        end
  returning request_count into v_count;

  return v_count <= p_limit;
end;
$$;

revoke all on function private.pxs_consume_job_application_rate_limit(uuid,text,integer,integer) from public, anon, authenticated;

create or replace function public.pxs_submit_job_application(
 p_role_track text,p_role_title text,p_work_mode text,p_full_name text,p_phone text,
 p_current_location text,p_linkedin_url text,p_cover_note text,p_resume_path text,
 p_attachments jsonb default '[]'::jsonb
) returns table(application_id uuid,reference_code text,member_uid_number text)
language plpgsql
security definer
set search_path=pg_catalog,public,auth,storage,private,pg_temp
as $$
declare
 v_uid uuid:=auth.uid();
 v_email text;
 v_member_uid text;
 v_id uuid;
 v_ref text;
 v_file jsonb;
 v_path text;
begin
 if v_uid is null then raise exception 'Sign in with a PXS member account to apply'; end if;

 select u.email,mp.uid_number into v_email,v_member_uid
 from auth.users u
 join public.member_profiles mp on mp.id=u.id
 where u.id=v_uid;

 if v_member_uid is null then raise exception 'Verified PXS member profile not found'; end if;

 if coalesce(length(trim(p_role_track)),0)=0 or length(p_role_track)>100
    or coalesce(length(trim(p_role_title)),0)=0 or length(p_role_title)>140 then
   raise exception 'Choose a valid PXS career track and role';
 end if;
 if p_work_mode is null or p_work_mode not in ('On-site','Hybrid','Remote') then raise exception 'Choose a valid work mode'; end if;
 if coalesce(length(trim(p_full_name)),0)<2 or length(p_full_name)>120 then raise exception 'Enter your full name'; end if;
 if coalesce(length(trim(p_phone)),0)<6 or length(p_phone)>40 then raise exception 'Enter a valid phone number'; end if;
 if coalesce(length(trim(p_current_location)),0)<2 or length(p_current_location)>120 then raise exception 'Enter your current location'; end if;
 if p_linkedin_url is not null and length(p_linkedin_url)>500 then raise exception 'Portfolio URL is too long'; end if;
 if p_cover_note is not null and length(p_cover_note)>4000 then raise exception 'Cover note is too long'; end if;

 -- Maximum three submissions per member per hour. This limiter is private and
 -- callable only by this SECURITY DEFINER function's owner.
 if not private.pxs_consume_job_application_rate_limit(v_uid,'job_application_submit',3600,3) then
   raise exception using errcode='P0001', message='Submission limit reached. Please try again later.';
 end if;

 if p_resume_path is null
    or length(p_resume_path)>500
    or left(p_resume_path,length(v_uid::text)+1)<>v_uid::text||'/'
    or position('..' in p_resume_path)>0
    or not exists(select 1 from storage.objects o
                  where o.bucket_id='pxs-job-applications' and o.name=p_resume_path) then
   raise exception 'Upload your CV/Resume to your private member folder';
 end if;

 if jsonb_typeof(coalesce(p_attachments,'[]'::jsonb))<>'array'
    or jsonb_array_length(coalesce(p_attachments,'[]'::jsonb))>5
    or octet_length(coalesce(p_attachments,'[]'::jsonb)::text)>4096 then
   raise exception 'Invalid supporting document list';
 end if;

 for v_file in select value from jsonb_array_elements(coalesce(p_attachments,'[]'::jsonb)) loop
   if jsonb_typeof(v_file)<>'object'
      or (select count(*) from jsonb_object_keys(v_file))<>1
      or jsonb_typeof(v_file->'path')<>'string' then
     raise exception 'Each supporting document must contain only a path';
   end if;

   v_path := v_file->>'path';
   if coalesce(v_path,'')=''
      or length(v_path)>500
      or position('..' in v_path)>0
      or left(v_path,length(v_uid::text)+1)<>v_uid::text||'/'
      or not exists(select 1 from storage.objects o
                    where o.bucket_id='pxs-job-applications' and o.name=v_path) then
     raise exception 'Supporting files must be uploaded to your private member folder';
   end if;
 end loop;

 if exists (
   select 1
   from jsonb_array_elements(coalesce(p_attachments,'[]'::jsonb)) a
   group by a->>'path'
   having count(*)>1
 ) then
   raise exception 'Duplicate supporting document paths are not allowed';
 end if;

 insert into public.pxs_job_applications(
   member_id,member_uid_number,role_track,role_title,work_mode,full_name,email,phone,
   current_location,linkedin_url,cover_note,resume_path,attachments
 )
 values(
   v_uid,v_member_uid,trim(p_role_track),trim(p_role_title),p_work_mode,trim(p_full_name),
   v_email,trim(p_phone),trim(p_current_location),nullif(trim(p_linkedin_url),''),
   nullif(trim(p_cover_note),''),p_resume_path,coalesce(p_attachments,'[]'::jsonb)
 )
 returning id,pxs_job_applications.reference_code into v_id,v_ref;

 return query select v_id,v_ref,v_member_uid;
end;
$$;

revoke all on function public.pxs_submit_job_application(text,text,text,text,text,text,text,text,text,jsonb) from public,anon;
grant execute on function public.pxs_submit_job_application(text,text,text,text,text,text,text,text,text,jsonb) to authenticated;
