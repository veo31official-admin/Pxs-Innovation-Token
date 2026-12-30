// Direct-to-R2 upload signing for community media. Disabled unless R2_UPLOADS_ENABLED=true.
// Admin-only, like the Supabase Storage path in pxs-community-media. Returns a short-lived presigned PUT URL.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { AwsClient } from "https://esm.sh/aws4fetch@1.0.20";

const AUTH_URL = "https://erwampzcvcsmftfqjwyi.supabase.co";
const AUTH_KEY = "sb_publishable_XWUgkual5jHLJGZ9XJQEDA_TJSAbxjs";
const DB_URL = Deno.env.get("SUPABASE_URL");
const KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
if (!DB_URL || !KEY) throw new Error("R2 upload environment is incomplete.");
const db = createClient(DB_URL, KEY, { auth: { persistSession: false, autoRefreshToken: false } });

const ENABLED = Deno.env.get("R2_UPLOADS_ENABLED") === "true";
const TYPES: Record<string, { ext: string; max: number }> = {
  "image/jpeg": { ext: "jpg", max: 2 * 1024 * 1024 },
  "image/png": { ext: "png", max: 2 * 1024 * 1024 },
  "image/webp": { ext: "webp", max: 2 * 1024 * 1024 },
};
const origins = ["https://pxs-innovation-frontend-git.pages.dev"];

function allowed(o: string | null) {
  if (!o) return true;
  if (origins.includes(o)) return true;
  return /^https:\/\/([a-z0-9-]+\.)?pxs-innovation-frontend-git\.pages\.dev$/.test(o);
}
function cors(o: string | null): HeadersInit {
  const h: Record<string, string> = {
    "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    Vary: "Origin",
  };
  if (o && allowed(o)) h["Access-Control-Allow-Origin"] = o;
  return h;
}
function out(v: unknown, s = 200, o: string | null = null) {
  return new Response(JSON.stringify(v), {
    status: s,
    headers: { ...cors(o), "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("Origin");
  if (origin && !allowed(origin)) return out({ error: "Origin not allowed" }, 403, origin);
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(origin) });
  if (req.method !== "POST") return out({ error: "Method not allowed" }, 405, origin);
  if (!ENABLED) return out({ error: "Direct uploads are not enabled yet." }, 503, origin);

  const auth = req.headers.get("Authorization") || "";
  if (!auth.startsWith("Bearer ")) return out({ error: "Sign in to use the Community Hub." }, 401, origin);

  let user: any;
  try {
    const r = await fetch(AUTH_URL + "/auth/v1/user", { headers: { apikey: AUTH_KEY, Authorization: auth } });
    if (!r.ok) return out({ error: "Your session is invalid or expired. Sign in again." }, 401, origin);
    user = await r.json();
  } catch {
    return out({ error: "Authentication service unavailable." }, 503, origin);
  }
  if (!user?.id) return out({ error: "Your session is invalid or expired. Sign in again." }, 401, origin);

  let b: any;
  try { b = await req.json(); } catch { return out({ error: "Invalid JSON body" }, 400, origin); }

  try {
    const { data: role, error: roleError } = await db.from("admin_roles").select("role").eq("user_id", user.id).maybeSingle();
    if (roleError) throw roleError;
    if (!role || !["owner", "admin"].includes(role.role)) return out({ error: "Owner or administrator access is required." }, 403, origin);

    // Fail closed: if the limiter errors, do not sign anything.
    const { data: allowedCall, error: limitError } = await db.rpc("pxs_consume_api_rate_limit", {
      p_user_id: user.id, p_action: "community_media_sign", p_window_seconds: 60, p_limit: 10,
    });
    if (limitError) return out({ error: "Request protection is temporarily unavailable." }, 503, origin);
    if (!allowedCall) return out({ error: "Too many uploads. Wait a minute and try again." }, 429, origin);

    const mime = String(b.mime || "");
    const size = Number(b.size);
    const type = TYPES[mime];
    if (!type) return out({ error: "Upload a JPG, PNG or WebP image." }, 422, origin);
    if (!Number.isFinite(size) || size <= 0 || size > type.max) return out({ error: "Images must be 2 MB or smaller." }, 413, origin);

    const accountId = Deno.env.get("R2_ACCOUNT_ID");
    const bucket = Deno.env.get("R2_BUCKET");
    const publicBase = Deno.env.get("R2_PUBLIC_URL");
    const aws = new AwsClient({
      accessKeyId: Deno.env.get("R2_ACCESS_KEY_ID") || "",
      secretAccessKey: Deno.env.get("R2_SECRET_ACCESS_KEY") || "",
      service: "s3",
      region: "auto",
    });
    if (!accountId || !bucket || !publicBase) return out({ error: "Direct uploads are not configured." }, 503, origin);

    const key = `community/${crypto.randomUUID()}.${type.ext}`;
    const target = new URL(`https://${accountId}.r2.cloudflarestorage.com/${bucket}/${key}`);
    target.searchParams.set("X-Amz-Expires", "300");
    const signed = await aws.sign(target, { method: "PUT", aws: { signQuery: true } });

    return out({ upload_url: signed.url, public_url: `${publicBase.replace(/\/$/, "")}/${key}`, path: key, expires_in: 300 }, 200, origin);
  } catch {
    return out({ error: "Community upload service error." }, 500, origin);
  }
});
