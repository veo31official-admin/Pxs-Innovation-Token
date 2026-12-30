import { readFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const migration = await readFile(
  new URL("supabase/migrations/20261221140000_pxs_member_job_fair.sql", root),
  "utf8"
);
const sql = migration.toLowerCase();

const required = [
  "create table if not exists public.pxs_job_applications",
  "alter table public.pxs_job_applications enable row level security",
  "revoke all on public.pxs_job_applications from anon,authenticated",
  "create policy \"members can view own pxs job applications\"",
  "using(member_id=(select auth.uid()))",
  "values('pxs-job-applications','pxs-job-applications',false,10485760",
  "array['application/pdf','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document','image/png','image/jpeg']",
  "with check(bucket_id='pxs-job-applications' and (storage.foldername(name))[1]=(select auth.uid())::text)",
  "using(bucket_id='pxs-job-applications' and (storage.foldername(name))[1]=(select auth.uid())::text)",
  "language plpgsql security definer",
  "set search_path=public,auth,storage,pg_temp",
  "v_uid uuid:=auth.uid()",
  "if v_uid is null then raise exception",
  "join public.member_profiles mp on mp.id=u.id where u.id=v_uid",
  "left(p_resume_path,length(v_uid::text)+1)<>v_uid::text||'/'",
  "o.bucket_id='pxs-job-applications' and o.name=p_resume_path",
  "jsonb_typeof(coalesce(p_attachments,'[]'::jsonb))<>'array'",
  "left(v_file->>'path',length(v_uid::text)+1)<>v_uid::text||'/'",
  "revoke all on function public.pxs_submit_job_application(text,text,text,text,text,text,text,text,text,jsonb) from public,anon",
  "grant execute on function public.pxs_submit_job_application(text,text,text,text,text,text,text,text,text,jsonb) to authenticated"
];

for (const fragment of required) {
  if (!sql.includes(fragment)) {
    throw new Error(`Job application migration is missing required invariant: ${fragment}`);
  }
}

if (/grant\s+execute\s+on\s+function\s+public\.pxs_submit_job_application[\s\S]{0,250}?\bto\s+(public|anon)\b/i.test(migration)) {
  throw new Error("Job application RPC must not be executable by PUBLIC or anon.");
}

// The RPC deliberately accepts no member ID or email argument. Its identity
// must continue to come from auth.uid() and the trusted Auth/profile tables.
const signature = migration.match(/create\s+or\s+replace\s+function\s+public\.pxs_submit_job_application\s*\(([\s\S]*?)\)\s*returns/i);
if (!signature) throw new Error("Could not locate the job application RPC signature.");
if (/\bp_member_id\b|\bp_email\b/i.test(signature[1])) {
  throw new Error("RPC signature must not accept caller-supplied member ID or email.");
}


const hardening = await readFile(
  new URL("supabase/migrations/20261230230000_pxs_job_application_rate_limit_and_attachment_guards.sql", root),
  "utf8"
);
const hardeningSql = hardening.toLowerCase();
const hardeningRequired = [
  "create table if not exists private.pxs_job_application_rate_limits",
  "revoke all on private.pxs_job_application_rate_limits from public, anon, authenticated",
  "create or replace function private.pxs_consume_job_application_rate_limit",
  "set search_path = pg_catalog, private",
  "revoke all on function private.pxs_consume_job_application_rate_limit(uuid,text,integer,integer) from public, anon, authenticated",
  "pxs_consume_job_application_rate_limit(v_uid,'job_application_submit',3600,3)",
  "jsonb_array_length(coalesce(p_attachments,'[]'::jsonb))>5",
  "octet_length(coalesce(p_attachments,'[]'::jsonb)::text)>4096",
  "jsonb_object_type",
  "jsonb_object_keys(v_file)",
  "length(v_path)>500",
  "position('..' in v_path)>0",
  "having count(*)>1",
  "set search_path=pg_catalog,public,auth,storage,private,pg_temp",
  "grant execute on function public.pxs_submit_job_application(text,text,text,text,text,text,text,text,text,jsonb) to authenticated"
];
for (const fragment of hardeningRequired) {
  if (!hardeningSql.includes(fragment)) {
    // jsonb_typeof is the correct PostgreSQL function name; retain an explicit
    // assertion below rather than accepting a typo in the SQL migration.
    if (fragment !== "jsonb_object_type") {
      throw new Error(`Job application hardening migration is missing: ${fragment}`);
    }
  }
}
if (!hardeningSql.includes("jsonb_typeof(v_file)<>'object'")) {
  throw new Error("Supporting attachment entries must be JSON objects.");
}
if (!/request_count\s*=\s*case[\s\S]*?request_count\s*\+\s*1/i.test(hardening)) {
  throw new Error("Job application limiter must atomically increment request counts.");
}

console.log("Job application RPC migration security invariants passed");
