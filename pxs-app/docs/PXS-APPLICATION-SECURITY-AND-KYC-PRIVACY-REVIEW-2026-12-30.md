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
