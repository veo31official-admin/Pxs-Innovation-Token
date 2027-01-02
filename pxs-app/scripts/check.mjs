import { readFile, readdir } from "node:fs/promises";
import vm from "node:vm";

const root = new URL("../", import.meta.url);
const browserScripts = [
  "js/app.js",
  "js/pxs-addons.js",
  "js/auth-preview.js",
  "js/member-profile.js",
  "js/pxs-auth.js",
  "js/pxs-config.js",
  "js/pxs-dashboard.js",
  "js/community-hub.js",
  "js/pwa.js",
  "js/pxs-cinematic-intro.js",
  "js/pxs-intro-gallery.js",
  "js/pxs-pow-worker.js",
  "js/pxs-ai-assistant.js",
  "js/pxs-official-news.js",
  "js/pxs-sidebar.js",
  "js/pxs-productivity.js",
  "js/image-protection.js",
  "service-worker.js",
  "workers/pxs-guide-ai/worker.js"
];

for (const file of browserScripts) {
  const source = await readFile(new URL(file, root), "utf8");
  const parseable = file === "workers/pxs-guide-ai/worker.js"
    ? source.replace("export default", "const __worker_export__ = ")
    : source;
  new vm.Script(parseable, { filename: file });
  console.log(`syntax ok: ${file}`);
}

// Supabase CLI requires unique numeric migration versions. Fail CI if two
// migration filenames share a version, before a deploy can be blocked.
const migrationsDir = new URL("supabase/migrations/", root);
const migrationFiles = (await readdir(migrationsDir)).filter((name) => name.endsWith(".sql"));
const versions = new Map();
for (const name of migrationFiles) {
  const match = name.match(/^(\d+)_/);
  if (!match) throw new Error(`Migration filename has no numeric version: ${name}`);
  const version = match[1];
  if (versions.has(version)) {
    throw new Error(`Duplicate migration version ${version}: ${versions.get(version)} and ${name}`);
  }
  versions.set(version, name);
}
console.log(`migration versions ok: ${versions.size} unique files`);

// The production Pages origin must be explicitly allowed by the KYC API.
// Keep this exact-origin check so a future CORS edit cannot silently break KYC.
const kycSource = await readFile(new URL("supabase/functions/pxs-kyc/index.ts", root), "utf8");
if (!kycSource.includes('"https://pxs-innovation-token.pages.dev"')) {
  throw new Error("KYC CORS allowlist is missing the canonical PXS Pages origin.");
}
if (!kycSource.includes("const origins = [")) {
  throw new Error("KYC CORS allowlist is missing its explicit origin list.");
}
if (!kycSource.includes('action === "prepare_upload" || action === "submit"') ||
    !kycSource.includes("Identity verification applications are temporarily closed")) {
  throw new Error("KYC uploads and submissions must remain closed until privacy approval.");
}
if (!kycSource.includes('db.rpc("pxs_consume_api_rate_limit"') ||
    !kycSource.includes('status: 429') || !kycSource.includes('"Retry-After": "60"') ||
    !kycSource.includes('consumeRateLimit("admin_list"') ||
    !kycSource.includes('consumeRateLimit("admin_decide"')) {
  throw new Error("KYC server-side rate limiter or admin limits are missing.");
}
console.log("KYC CORS, collection-closure, and rate-limit checks passed");


// Validate the KYC limiter migration's security boundary and atomic counter.
// These source checks do not replace applying and exercising the migration
// against a disposable PostgreSQL/Supabase database.
const kycMigration = await readFile(
  new URL("supabase/migrations/20261230210000_pxs_kyc_rate_limit_actions.sql", root),
  "utf8"
);
for (const action of [
  "kyc_status",
  "kyc_prepare_upload",
  "kyc_submit",
  "kyc_admin_list",
  "kyc_admin_decide"
]) {
  if (!kycMigration.includes(`'${action}'`)) {
    throw new Error(`KYC rate-limit migration is missing action: ${action}`);
  }
}
for (const required of [
  "security definer",
  "set search_path = pg_catalog, private",
  "on conflict (user_id, action) do update",
  "returning request_count into v_count",
  "return v_count <= p_limit",
  "revoke all on function public.pxs_consume_api_rate_limit(uuid,text,integer,integer) from public, anon, authenticated",
  "grant execute on function public.pxs_consume_api_rate_limit(uuid,text,integer,integer) to service_role"
]) {
  if (!kycMigration.toLowerCase().includes(required.toLowerCase())) {
    throw new Error(`KYC rate-limit migration is missing security invariant: ${required}`);
  }
}
console.log("KYC migration allowlist, atomic counter, and privilege checks passed");


// Keep the browser upload contract aligned with the strict production RPC.
// Storage metadata is normalized by extension and the RPC receives path-only
// attachment objects; names, sizes, and client-supplied MIME values stay out.
const jobFairSource = await readFile(new URL("js/job-fair.js", root), "utf8");
for (const required of [
  "function mimeFor(ext)",
  "contentType:mime",
  "return path;",
  "p_resume_path:cv",
  "p_attachments:files.map(path=>({path}))",
  "if(extras.length>5)"
]) {
  if (!jobFairSource.includes(required)) {
    throw new Error(`Job Fair upload contract is missing: ${required}`);
  }
}
if (jobFairSource.includes("return{path,name:f.name,size:f.size,type:")) {
  throw new Error("Job Fair uploads must not send extra attachment metadata to the strict RPC.");
}
console.log("Job Fair upload MIME and RPC payload checks passed");

// Keep production SEO metadata and the supplied POW media source aligned
// with the active Cloudflare Pages origin and asset name.
const homeSource = await readFile(new URL("index.html", root), "utf8");
const productionOrigin = "https://pxs-innovation-token.pages.dev/";
for (const required of [
  `<link rel="canonical" href="${productionOrigin}">`,
  `<meta property="og:url" content="${productionOrigin}">`,
  `<meta property="og:image" content="${productionOrigin}assets/intro-gallery/01-global-economic-ecosystem.jpg">`
]) {
  if (!homeSource.includes(required)) {
    throw new Error(`Homepage production metadata is missing or stale: ${required}`);
  }
}
if (homeSource.includes("pxs-innovation-frontend-git.pages.dev")) {
  throw new Error("Homepage still references the retired Cloudflare Pages hostname.");
}
const addonsSource = await readFile(new URL("js/pxs-addons.js", root), "utf8");
if (!addonsSource.includes("/assets/video/new-node-fixed.mp4")) {
  throw new Error("POW node view is not referencing the supplied new-node-fixed.mp4 asset.");
}
if (addonsSource.includes("/assets/video/new-node.mp4")) {
  throw new Error("POW node view still references the retired new-node.mp4 asset.");
}
const robotsSource = await readFile(new URL("robots.txt", root), "utf8");
const sitemapSource = await readFile(new URL("sitemap.xml", root), "utf8");
if (!robotsSource.includes("Sitemap: https://pxs-innovation-token.pages.dev/sitemap.xml")) {
  throw new Error("robots.txt sitemap URL is not using the canonical production host.");
}
if (!sitemapSource.includes("https://pxs-innovation-token.pages.dev/") || sitemapSource.includes("pxs-innovation-frontend-git.pages.dev")) {
  throw new Error("sitemap.xml is not using only the canonical production host.");
}
const activeOriginFiles = [
  "supabase/functions/start-participation/index.ts",
  "supabase/functions/complete-participation/index.ts",
  "supabase/functions/cancel-participation/index.ts",
  "supabase/functions/claim-daily-base/index.ts",
  "supabase/functions/pxs-community-api/index.ts",
  "supabase/functions/pxs-community-media/index.ts",
  "supabase/functions/pxs-community-r2-upload/index.ts",
  "supabase/functions/pxs-kyc/index.ts",
  "supabase/functions/pxs-rewards-api/index.ts",
  "workers/pxs-guide-ai/worker.js"
];
for (const file of activeOriginFiles) {
  const source = await readFile(new URL(file, root), "utf8");
  if (source.includes("pxs-innovation-frontend-git.pages.dev")) {
    throw new Error(`Retired Pages hostname remains in active service source: ${file}`);
  }
  if (!source.includes("pxs-innovation-token")) {
    throw new Error(`Canonical PXS Pages hostname or project pattern is missing from: ${file}`);
  }
}
console.log("Active service origin allowlists use the canonical PXS Pages project");
