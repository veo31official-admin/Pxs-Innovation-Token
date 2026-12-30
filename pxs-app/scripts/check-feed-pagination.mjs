// Contract checks for feed cursor pagination and client-side image optimisation.
import { readFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";

const read = (path) => readFileSync(path, "utf8");
const failures = [];
const expect = (name, ok) => { if (!ok) failures.push(name); };

const migration = "supabase/migrations/20261230090000_community_feed_cursor_index.sql";
expect("cursor index migration exists", existsSync(migration));
expect("cursor index is ordered (created_at desc, id desc)",
  /community_posts_feed_cursor_idx[\s\S]*\(created_at desc, id desc\)/.test(read(migration)));

const api = read("supabase/functions/pxs-community-api/index.ts");
expect("feed accepts a cursor", api.includes("before_created_at") && api.includes("before_id"));
expect("feed returns next_cursor", api.includes("next_cursor"));
expect("feed rejects malformed cursors", api.includes("Invalid feed cursor"));
expect("feed page size is capped at 50", api.includes("Math.min(Math.max(Math.floor(Number(b.limit))||50,1),50)"));
expect("feed no longer uses OFFSET", !api.includes(".range(") && !/offset/i.test(api.split('if(a==="feed")')[1]?.split('if(a==="')[0] || ""));

const hub = read("js/community-hub.js");
expect("hub has load-older control", hub.includes('#communityLoadOlder') && hub.includes("async function loadOlder"));
expect("hub merges older pages across refreshes", hub.includes("function combinePosts"));
expect("hub page HTML has load-older button", read("community.html").includes('id="communityLoadOlder"'));

const media = read("js/community-media.js");
expect("uploader compresses images to WebP", media.includes("compressImage") && media.includes('"image/webp"'));
expect("uploader caps longest edge at 1280px", media.includes("const MAX_EDGE = 1280"));
expect("uploader falls back to the original file", media.includes("return original"));

const r2 = read("supabase/functions/pxs-community-r2-upload/index.ts");
expect("R2 signing is off unless explicitly enabled", r2.includes('R2_UPLOADS_ENABLED') && r2.includes('=== "true"') && r2.includes("not enabled yet"));
expect("R2 signing is admin-only", r2.includes("admin_roles") && r2.includes('["owner", "admin"]'));
expect("R2 signing is rate limited and fails closed", r2.includes("community_media_sign") && r2.includes("limitError) return"));
expect("R2 signing validates type and size", r2.includes("type.max") && r2.includes("image/webp"));
expect("R2 secrets are not hardcoded", !/secretAccessKey:\s*"[^"]+"/.test(r2));
expect("palette stylesheet is linked on community page", read("community.html").includes("/css/pxs-palette.css") && existsSync("css/pxs-palette.css"));

for (const file of ["js/community-hub.js", "js/community-media.js"]) {
  try { execFileSync(process.execPath, ["--check", file], { stdio: "pipe" }); }
  catch (error) { failures.push(`syntax: ${file}\n${error.stderr}`); }
}

if (failures.length) {
  console.error("feed pagination checks failed:\n- " + failures.join("\n- "));
  process.exit(1);
}
console.log("feed pagination and image optimisation checks passed");
