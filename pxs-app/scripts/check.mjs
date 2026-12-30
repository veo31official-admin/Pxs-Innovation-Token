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
