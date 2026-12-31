# PXS Application — Read-Only Security and Privacy Review

**Review date:** 2026-12-30  
**Scope:** Static review of the committed frontend, KYC Edge Function, KYC migration, Supabase migration inventory, and Cloudflare Pages headers.  
**Review type:** Repository inspection only. No live PXS database, production Edge Function, Cloudflare deployment, or applicant records were accessed. This is not a penetration test, legal opinion, or professional security audit.

## Executive summary

The repository has a substantial static PXS app, Supabase migrations and Edge Functions, a separate Cloudflare Worker configuration, and browser-side authentication. The latest blockchain CI workflow passed, but that workflow does not validate the frontend or live Supabase configuration.

**Do not open KYC collection yet.** The current KYC implementation collects highly sensitive identity data (legal name, date of birth, nationality, country, residential address, ID type, and optional ID document) while the newly drafted privacy policy remains unapproved. The repository does not currently establish a complete retention/deletion process or a final, published privacy notice.

## Findings

### 1. High — KYC collects more personal data than the current approved state permits

Evidence:
- `supabase/migrations/20261223160000_kyc_light_verification.sql` creates columns for legal name, date of birth, nationality, country, address, ID type, and uploaded ID path.
- `js/kyc.js` submits those fields and can upload identity documents.
- `supabase/functions/pxs-kyc/index.ts` stores the submission and provides signed document links to admins.

The governance privacy policy currently exists only as an unapproved draft and explicitly says applications remain closed and applicant data should not be collected.

**Required action before launch:** keep KYC submissions disabled or hidden until the responsible entity, legal/privacy review, final notice, purposes/lawful basis, retention duration, deletion process, reviewer access, and appeal procedure are approved. Do not collect real identity documents for testing.

### 2. High — No demonstrated retention or deletion workflow for KYC records and ID files

The reviewed migration creates a private storage bucket, but no retention schedule, deletion job, applicant deletion workflow, or document lifecycle cleanup was found in the reviewed KYC migration/function. Rejected submissions can be resubmitted, but the prior ID object is not visibly deleted by the reviewed function.

**Required action:** define and approve retention periods and deletion rules; implement a controlled deletion path for database records and storage objects; log deletion outcomes without retaining the deleted identity content. Do not invent a retention period before governance/legal review.

### 3. High — KYC production origin allowlist appears inconsistent with the canonical Pages hostname

The reviewed Edge Function allows:
- `https://pxs-innovation-frontend-git.pages.dev`
- preview subdomains matching `*.pxs-innovation-frontend-git.pages.dev`

The project's documented canonical Pages hostname is `https://pxs-innovation-token.pages.dev`, which does not match that allowlist. Browser requests from the canonical production site may therefore be rejected with 403 before the KYC request is processed.

**Required action:** confirm the actual deployed frontend hostname and intended KYC function URL, then update the allowlist to exact approved origins and add a regression test. Do not use a wildcard for arbitrary origins.

### 4. Medium — KYC request throttling is not visible in the reviewed Edge Function

The reviewed KYC function does not visibly implement per-user/IP request limits for status, upload preparation, submission, or admin actions. The separate Worker rate limiter in `wrangler.jsonc` is for the AI Worker and does not demonstrate protection for this Supabase Edge Function.

**Required action:** implement server-enforced limits and abuse monitoring for the KYC endpoint before enabling it. Client-side limits alone are insufficient.

### 5. Medium — KYC backend project mapping and live migration status are not proven by repository evidence

The KYC function verifies the bearer token against a hard-coded identity project URL and uses `SUPABASE_URL` plus `SUPABASE_SERVICE_ROLE_KEY` for database/storage access. This may be an intentional two-project design, but the code alone does not prove which live project contains the KYC table, storage bucket, admin-role records, and function deployment.

The committed migration inventory is a dated snapshot and does not list the KYC migration among the live migration ledger entries shown in that snapshot. That inventory is not current enough to establish today's live schema.

**Required action:** before deployment, verify (read-only) the actual target project for the function, the KYC table and bucket, the admin_roles table, the applied migration ledger, and the auth project. Confirm that the service-role secret belongs to the same database project used by the KYC table and bucket. Never print or commit service-role keys.

### 6. Positive controls observed in the reviewed source

- KYC storage bucket is configured as private, with a 5 MB limit and MIME allowlist.
- KYC table has RLS enabled and direct browser table access revoked.
- KYC Edge Function requires a bearer token and verifies it against the identity Auth endpoint.
- Admin listing and decision actions check for owner/admin role.
- Admin document links are short-lived (five minutes).
- KYC responses set `Cache-Control: no-store`.
- EIP-191 wallet-binding migration uses one-time challenges, expiry, and consumed-at state.
- Frontend config contains publishable keys, not a service-role key. Publishable keys are designed to be public; they must still be paired with correct RLS and server authorization.

These observations do not prove that the deployed project matches the repository or that all surrounding policies are secure.

## Environment / verification limitation

The connected Supabase account currently lists only one project, `Jesus Reigns Users` (`qwctlbcpesrmhoxsifio`). The PXS project references in the repository's dated inventory are not exposed in that connection response. No PXS database inspection or migration execution was attempted.

## Recommended order of work

1. Keep KYC collection closed until privacy/governance approvals are complete.
2. Confirm which Supabase project hosts the KYC Edge Function, database table, storage bucket, and admin roles.
3. Confirm the canonical production frontend origin and correct the exact CORS allowlist with regression tests.
4. Design and implement server-side rate limiting and abuse logging.
5. Approve retention/deletion rules, then implement and test deletion of both database records and stored ID objects.
6. Run Supabase security/performance advisors and verify live migration state when the correct PXS projects are connected.
7. Only then perform controlled staging tests using synthetic data, never real identity documents.

## Explicit non-actions

No live database was changed. No migration was applied. No Edge Function was deployed. No KYC data was collected or inspected. No token, treasury, Safe, or distribution action was performed.


## Live Supabase verification — 2026-12-30

The user reconnected the Supabase account. Read-only inspection confirmed:
- `PXS-Rewards-Engine` (`marhvonpjcovnfhhvisk`) is ACTIVE_HEALTHY in ap-southeast-1.
- `Pxs-Users` (`erwampzcvcsmftfqjwyi`) is ACTIVE_HEALTHY in eu-west-1.
- KYC table, private `kyc-documents` bucket, and `pxs-kyc` Edge Function are in PXS-Rewards-Engine.
- KYC authentication checks user sessions against the Pxs-Users Auth project. This matches the split identity/data architecture in the deployed function.
- Live KYC table has RLS enabled, zero direct policies, and table grants only for postgres and service_role. This keeps direct browser table access closed.
- Live KYC submission rows: 0. Live KYC document objects: 0.
- The live KYC Edge Function was version 1 at initial inspection. Its origin allowlist did not include the canonical Pages hostname.
- The repository update added the canonical origin and closed both `prepare_upload` and `submit` actions while privacy approval is pending.
- The updated function was deployed to PXS-Rewards-Engine as version 2. A subsequent live function read confirmed version 2, ACTIVE status, canonical origin present, and the upload/submission closure guard present. No database migration was applied and no KYC records or files were created.

### Additional live findings

**Pxs-Users Auth:** Supabase reports leaked-password protection disabled. Enable it in Auth security settings after reviewing the user impact and testing password flows.

**Pxs-Users job application RPC:** `public.pxs_submit_job_application` is SECURITY DEFINER and executable by authenticated users. The live definition sets a fixed search_path, requires `auth.uid()`, verifies the member profile, validates fields, and requires uploaded files to be in the caller's own folder. This appears to be an intentional authenticated submission RPC, not an automatic reason to revoke execution. Keep it under review and add focused authorization tests.

**Pxs-Users performance:** two RLS policies on `node_interest_registrations` re-evaluate auth functions per row. Supabase recommends wrapping stable auth calls in a scalar SELECT for better query planning. This is a performance optimization, not an observed access-control bypass.

**Pxs-Users informational checks:** `private.node_credentials` and `public.member_admin_audit_log` have RLS enabled with no policies. This can be intentional when access is restricted to privileged server-side roles; verify grants before adding any policies. Unused-index findings should not be acted on without workload review.

**PXS-Rewards-Engine:** Supabase reported informational RLS-without-policy findings for service-managed tables, including KYC. No warning-level security findings were returned for this project at inspection time. The KYC table's zero-policy state was verified to be paired with grants only for postgres and service_role.

## Revised status and remaining work

- KYC file uploads and submissions are now blocked at the deployed Edge Function while privacy/governance approval remains pending.
- The KYC `status`, `admin_list`, and `admin_decide` actions remain available to authenticated users/admins. The table is empty at inspection time.
- No retention/deletion process has yet been implemented.
- No server-side request rate limiter has yet been added to KYC.
- The live KYC CORS change and closure guard are deployed and source-read verified; an actual browser preflight/integration test remains outstanding.
- Enable leaked-password protection on Pxs-Users after a planned user-impact review.
- No applicant collection should resume until final privacy notice, retention schedule, deletion process, reviewer controls, and appeals process are approved.

This live review remains read-only apart from the explicitly described KYC Edge Function code deployment. No database schema or data was changed.


## Follow-up validation and deployment — 2026-12-30

- Application CI run `52747080145` completed successfully. The application checks, Deno type-check of all configured Edge Functions, Cloudflare Pages build, and required output verification passed.
- The live `pxs-market` Worker architecture was checked in Cloudflare. Its enabled workers.dev hostname is `pxs-market.android-eighteen-2026.workers.dev`; it does not currently expose the guessed `pxs-market.innovation-token.workers.dev` hostname as a configured custom domain.
- Corrected the wallet market endpoint, Pages Content Security Policy `connect-src`, and regression test to use the verified deployed workers.dev hostname.
- Deployed the KYC function again as version 3 to include the TypeScript nullability fix. A subsequent live function read confirmed version 3 ACTIVE, canonical Pages origin included, upload/submission guard present, and the rejection-reason type fix present.
- Cloudflare Pages Git integration is configured for this repository's `main` branch and `pxs-app/**` paths. At the time of this update, the latest observed production deployment still referenced an earlier commit; verify a new production deployment before claiming these latest frontend/CSP changes are live.

No PXS token, treasury, Mainnet, KYC applicant data, or database schema was changed.


### Final Pages deployment confirmation

- Manually triggered a Git-backed Cloudflare Pages production deployment from `main` at commit `b739a330cd4081dab869b082e123d7d93ee1f687`.
- Cloudflare deployment `7118167e-1e5a-441a-a7c0-eca19c39e09f` completed all stages successfully: queued, initialize, clone_repo, build, deploy.
- Cloudflare now reports this deployment as the project's latest production deployment. Canonical project hostname remains `https://pxs-innovation-token.pages.dev`; deployment-specific URL is `https://7118167e.pxs-innovation-token.pages.dev`.
- This confirms the Pages build and deployment pipeline completed. It is not a browser-based end-to-end test of every page, wallet provider, or third-party market API.

## Production KYC rate-limit deployment — 2026-12-30

- Applied migration `20261230210000_pxs_kyc_rate_limit_actions.sql` to `PXS-Rewards-Engine` (`marhvonpjcovnfhhvisk`) after the disposable PostgreSQL integration workflow passed.
- The migration extends the existing `public.pxs_consume_api_rate_limit` action allowlist with five KYC actions. It reuses the existing private table; no table was created and no applicant data was changed.
- Post-migration verification confirmed SECURITY DEFINER, pinned `search_path=pg_catalog, private`, service_role EXECUTE, and no EXECUTE for anon/authenticated.
- Existing rate-limit table row count remained 79. KYC submissions and KYC document objects remained zero.
- Deployed `pxs-kyc` Edge Function version 4 to the same PXS-Rewards-Engine project. The deployed source was fetched from repository main at blob SHA `f6e906d9a14a09b4e148075858287190fa7332a5`. Live function status is ACTIVE and `verify_jwt=false` is retained because the function performs its own bearer-token validation against the separate Pxs-Users Auth project.
- The function enforces per-user 60-second limits: status 30, prepare_upload 3, submit 2, admin_list 10, admin_decide 10. Limit errors fail closed and return HTTP 429 with Retry-After: 60.
- The existing collection-closed guard remains in place for `prepare_upload` and `submit`; both still return HTTP 503. This is intentional until privacy approvals and deletion controls are complete.
- The disposable PostgreSQL integration test is isolated CI coverage, not a production load test or penetration test.

## Follow-up Auth and RPC review — 2026-12-30

- Rechecked Supabase Security Issues for `Pxs-Users` (`erwampzcvcsmftfqjwyi`). Warning-level findings include leaked-password protection disabled and the authenticated-callable SECURITY DEFINER job application RPC.
- Read the live `public.pxs_submit_job_application` definition. It requires `auth.uid()`, joins the caller to their member profile, validates required application fields, and checks that resume/supporting files are in the caller's own folder in the private job-application bucket. EXECUTE is granted to authenticated and not anon. It uses a fixed search_path, but includes exposed `public` first. The warning remains for explicit security review; do not revoke EXECUTE or change it to SECURITY INVOKER without testing the application's submission path and the table/storage privilege model.
- Leaked-password protection remains disabled. Supabase documentation says it checks new/changed passwords against the HaveIBeenPwned Pwned Passwords API and is available on Pro and above. The connected Supabase tools do not expose an Auth security-setting update operation, so no setting was changed. Enable it in the Pxs-Users Dashboard under Authentication > Sign In / Providers > Auth settings, then test new signup, password change/reset, and existing-user sign-in behavior. Existing users can continue to sign in with their current password, but users changing passwords may need to meet strengthened rules.
- PXS-Rewards-Engine warning-level security issues query returned no findings at this check. This is a point-in-time advisor result, not proof of overall security.

## Outstanding KYC privacy decisions — do not implement guessed retention rules

Before implementing automated deletion, the responsible project owner/privacy reviewer must approve:
1. The exact purpose and lawful basis for each KYC field and document.
2. Whether a government ID document is necessary at all, and whether a less intrusive verification method is sufficient.
3. Retention duration for pending, approved, rejected, withdrawn, and abandoned applications.
4. The deletion trigger, exception/hold process, and whether any minimal audit metadata may be retained after document deletion.
5. Which named roles can review identity data, and the audit/appeal procedure.
6. The published privacy notice, contact channel for data-subject requests, and applicable jurisdictional review.

Do not invent retention durations or collect real identity documents for testing. KYC uploads and submissions remain disabled until these decisions are approved and the corresponding deletion workflow is implemented and tested.

### Follow-up verification of the job-application SECURITY DEFINER warning

- Read-only checks on `Pxs-Users` confirmed `anon` and `authenticated` do not have CREATE privileges on `public`, `auth`, or `storage`. This reduces the risk of untrusted callers planting objects in those schemas to influence the function's fixed search_path.
- `public.pxs_job_applications` has RLS enabled. The authenticated role has SELECT but not direct INSERT; the function is the intended submission path. This supports retaining the SECURITY DEFINER pattern rather than blindly revoking authenticated EXECUTE or switching to SECURITY INVOKER.
- The function still merits a focused review of its SELECT policies, storage upload policies, function-owner privileges, and abuse controls. No permissions or application behavior were changed during this check.
- The Supabase advisor warning is therefore recorded as a review item, not treated as proof of an exploitable vulnerability. Keep the RPC callable by authenticated users unless a tested replacement submission path is implemented.

### Second live check — job-application access policies and Auth status

- Re-ran the Pxs-Users Supabase security advisor. The same two warnings remain: leaked-password protection disabled, and authenticated execution of `public.pxs_submit_job_application(...)`.
- Read-only inspection confirmed the job-application table's only authenticated row policy is SELECT where `member_id = (select auth.uid())`. Authenticated has SELECT but no direct INSERT, UPDATE, or DELETE table privileges. The submission RPC remains the intended write path.
- The private `pxs-job-applications` storage bucket has authenticated SELECT and INSERT policies constrained to the caller's own UID folder. No authenticated UPDATE or DELETE policy for that bucket was found in the returned policy list. The separate member-avatar upload policy is scoped to the `member-avatars` bucket.
- This strengthens the case for retaining the authenticated SECURITY DEFINER submission RPC while testing it as a controlled boundary. It does not prove every function branch is safe; continue focused tests for profile ownership, attachment path validation, file size/type controls, duplicate submissions, and abuse limits.
- Leaked-password protection is still disabled. No Auth setting update action is exposed by the connected Supabase tools, so I did not change it. Dashboard: https://supabase.com/dashboard/project/erwampzcvcsmftfqjwyi/auth/users (open Authentication settings / password security). Enable the leaked-password protection control if the project plan supports it, then test signup, password update/reset, and existing-user login. Do not share passwords or recovery codes in chat.
- No production database, Auth configuration, Edge Function, or applicant data was modified during this follow-up.


## Production hostname correction — 2026-12-31

The earlier finding in this review that the KYC function allowed the retired `pxs-innovation-frontend-git.pages.dev` hostname is historical and has been resolved in the current repository source. The current `pxs-kyc` function allows the canonical `https://pxs-innovation-token.pages.dev` origin and preview hostnames belonging to that same Pages project. The rewards API and the other active service origin checks also use the canonical project hostname. The CI contract in `scripts/check.mjs` checks the active service sources for the retired hostname. The old hostname references above are retained only to preserve the audit history; they are not instructions to configure production.

The current production deployment is Cloudflare Pages project `pxs-innovation-token`, canonical hostname `https://pxs-innovation-token.pages.dev`, deployed from GitHub `main`. POW video playback still requires a real browser/device smoke test; successful build and deployment alone do not prove playback.
