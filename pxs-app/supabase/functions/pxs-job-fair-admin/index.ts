import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const ANON = Deno.env.get("SUPABASE_ANON_KEY")!;
const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const authClient = createClient(SUPABASE_URL, ANON, { auth: { persistSession: false, autoRefreshToken: false } });
const db = createClient(SUPABASE_URL, SERVICE, { auth: { persistSession: false, autoRefreshToken: false } });
const ORIGINS = new Set([
  "https://pxs-innovation-token.pages.dev",
  "https://a27b7e10.pxs-innovation-token.pages.dev"
]);

function isAllowedOrigin(origin: string | null): boolean {
  if (!origin) return true;
  if (ORIGINS.has(origin)) return true;
  try {
    const parsed = new URL(origin);
    return parsed.protocol === "https:" &&
      (parsed.hostname === "pxs-innovation-token.pages.dev" ||
       parsed.hostname.endsWith(".pxs-innovation-token.pages.dev"));
  } catch { return false; }
}
function response(body: unknown, status = 200, origin: string | null = null) {
  const headers = new Headers({ "Content-Type": "application/json", "Cache-Control": "no-store", "Vary": "Origin" });
  if (origin && isAllowedOrigin(origin)) headers.set("Access-Control-Allow-Origin", origin);
  headers.set("Access-Control-Allow-Headers", "authorization, apikey, content-type, x-client-info");
  headers.set("Access-Control-Allow-Methods", "POST, OPTIONS");
  return new Response(JSON.stringify(body), { status, headers });
}
function uuid(v: unknown): v is string {
  return typeof v === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(v);
}
Deno.serve(async (req) => {
  const origin = req.headers.get("Origin");
  if (origin && !isAllowedOrigin(origin)) return response({ error: "Origin not allowed" }, 403, origin);
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: response({},200,origin).headers });
  if (req.method !== "POST") return response({ error: "Method not allowed" }, 405, origin);
  const auth = req.headers.get("Authorization") || "";
  if (!auth.startsWith("Bearer ")) return response({ error: "Authentication required" }, 401, origin);
  let body: Record<string, unknown>;
  try {
    const raw = await req.text();
    if (raw.length > 8192) return response({ error: "Request too large" }, 413, origin);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error();
    body = parsed;
  } catch { return response({ error: "Invalid JSON body" }, 400, origin); }

  const token = auth.slice(7);
  const { data: authData, error: authError } = await authClient.auth.getUser(token);
  if (authError || !authData.user?.id) return response({ error: "Invalid or expired PXS session" }, 401, origin);
  const actorId = authData.user.id;
  const { data: roleRow, error: roleError } = await db.from("admin_roles")
    .select("role").eq("user_id", actorId).maybeSingle();
  if (roleError) return response({ error: "Administrator authorization unavailable" }, 503, origin);
  if (!roleRow || !["owner", "admin"].includes(roleRow.role)) return response({ error: "Administrator access required" }, 403, origin);

  const action = body.action;
  if (action === "list") {
    const { data, error } = await db.from("pxs_job_applications")
      .select("id,reference_code,member_uid_number,role_track,role_title,work_mode,full_name,email,phone,current_location,linkedin_url,cover_note,status,created_at,attachments")
      .order("created_at", { ascending: false }).limit(100);
    if (error) return response({ error: "Could not load applications" }, 500, origin);
    return response({ applications: data ?? [] }, 200, origin);
  }

  if (action === "document") {
    if (!uuid(body.application_id) || !["resume","attachment"].includes(String(body.document_type))) {
      return response({ error: "A valid application and document type are required" }, 400, origin);
    }
    const { data: app, error } = await db.from("pxs_job_applications")
      .select("resume_path,attachments").eq("id", body.application_id).maybeSingle();
    if (error || !app) return response({ error: "Application not found" }, 404, origin);
    let path: string | null = null;
    if (body.document_type === "resume") path = app.resume_path;
    else {
      const index = Number(body.attachment_index);
      if (!Number.isInteger(index) || index < 0 || index >= (app.attachments ?? []).length) {
        return response({ error: "Invalid attachment selection" }, 400, origin);
      }
      path = app.attachments[index]?.path ?? null;
    }
    const { data: owner, error: ownerError } = await db.from("pxs_job_applications")
      .select("member_id").eq("id", body.application_id).single();
    if (ownerError || !owner?.member_id || typeof path !== "string" || !path.startsWith(owner.member_id + "/")) {
      return response({ error: "Document path failed ownership validation" }, 403, origin);
    }
    const { data: signed, error: signError } = await db.storage.from("pxs-job-applications")
      .createSignedUrl(path, 60);
    if (signError || !signed?.signedUrl) return response({ error: "Could not create private document link" }, 503, origin);
    return response({ signed_url: signed.signedUrl, expires_in: 60 }, 200, origin);
  }

  if (action === "review") {
    if (!uuid(body.application_id) || !["in_review","shortlisted","closed"].includes(String(body.status)) ||
        typeof body.reason !== "string" || body.reason.trim().length < 5 || body.reason.trim().length > 500) {
      return response({ error: "A valid application, status and reason (5–500 characters) are required" }, 400, origin);
    }
    const { data, error } = await db.rpc("pxs_admin_review_job_application", {
      p_actor_id: actorId, p_application_id: body.application_id,
      p_new_status: body.status, p_reason: body.reason.trim()
    });
    if (error) {
      const message = String(error.message || "");
      if (message.includes("Administrator access required")) return response({ error: "Administrator access required" }, 403, origin);
      if (message.includes("Job application not found")) return response({ error: "Application not found" }, 404, origin);
      if (message.includes("Invalid status transition")) return response({ error: "This application status has already changed. Refresh the list." }, 409, origin);
      return response({ error: "Could not save application review" }, 400, origin);
    }
    return response({ review: Array.isArray(data) ? data[0] : null }, 200, origin);
  }
  return response({ error: "Unknown action" }, 400, origin);
});
