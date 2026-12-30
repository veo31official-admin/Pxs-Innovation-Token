# PXS Job Application RPC — Focused Follow-up

**Review date:** 2026-12-30  
**Project:** Pxs-Users (`erwampzcvcsmftfqjwyi`)  
**Review type:** Read-only live metadata/function inspection plus repository migration review. No application rows, storage objects, or user credentials were read or changed. This is not a penetration test or security certification.

## 1. Live function and privilege result

The live `public.pxs_submit_job_application` function was inspected directly.

- Owner: `postgres`
- `SECURITY DEFINER`: enabled
- Function search path: `public, auth, storage, pg_temp`
- `anon` EXECUTE: false
- `authenticated` EXECUTE: true
- Requires `auth.uid()`; rejects unauthenticated invocation.
- Looks up the caller's email and member UID by joining `auth.users` to `public.member_profiles` on the authenticated user's ID.
- Validates role track/title, work mode, full name, phone, current location, optional portfolio URL, and cover note lengths.
- Requires the resume and every supporting-file path to begin with the caller's own UID folder and checks that each object exists in the private `pxs-job-applications` bucket.
- Inserts the application using the authenticated user's ID and email obtained from the database, rather than accepting a caller-supplied member ID or email.

This is consistent with the intended member-only submission route. Do not revoke EXECUTE or switch to SECURITY INVOKER without a tested replacement; the function is the intended path around direct table INSERT being unavailable to browser roles.

## 2. Current Supabase advisor warning

The current Pxs-Users security advisor reports:
- Leaked-password protection disabled (plan limitation already documented separately).
- Authenticated users can execute a SECURITY DEFINER function: `pxs_submit_job_application`.

The second item is a warning about a powerful function exposed to signed-in users, not proof of an exploit. The function appears intentionally callable by authenticated members and has caller-identity checks and path ownership checks. The correct response is focused authorization and abuse testing, not blindly revoking the function.

The function owner is `postgres`, and the function pins a search path. The current search path does not explicitly put `pg_catalog` first. Because schema CREATE privileges for browser roles were previously verified absent on `public`, `auth`, and `storage`, there is no evidence from this review that a caller can shadow objects in those schemas. Consider a future migration to explicitly set `search_path = pg_catalog, public, auth, storage, pg_temp` after verifying all referenced objects and running regression tests. This is a defense-in-depth hardening suggestion, not an emergency production change.

## 3. Remaining validation gaps

The current function checks file ownership and object existence, but this review did not establish all of the following:

1. A maximum number of supporting attachments.
2. A maximum serialized attachment metadata size.
3. Strict JSON object shape for each attachment entry (for example, only a `path` property with a bounded string).
4. Server-side per-member submission throttling or duplicate-submission policy.
5. Whether uploaded files are inspected for actual file signatures/content rather than trusting MIME metadata and filename extension.
6. Whether the frontend enforces the same file count and size limits and cleans up abandoned uploads.
7. Whether application data and uploaded CVs have an approved retention/deletion schedule.

The bucket migration sets a private bucket, a 10 MiB per-object limit, and an allowlist of PDF, DOC, DOCX, PNG, and JPEG MIME types. MIME metadata alone is not proof that file content is safe. Do not increase limits or widen MIME types without review.

## 4. Recommended next implementation sequence

Use an isolated test project and synthetic accounts/files first:

- Add tests for unauthenticated calls, missing member profile, wrong work mode, oversized fields, wrong-owner resume path, wrong-owner attachment path, missing object, malformed attachment JSON, excessive attachment count, and oversized metadata.
- Test that a caller cannot supply another member's identity or email.
- Confirm the frontend's actual upload path and error handling before changing RPC behavior.
- Decide a product rule for repeat submissions; if duplicates should be blocked, implement a server-enforced rule and a safe unique constraint or transaction guard.
- Add server-side throttling in the same Pxs-Users project or an appropriately trusted service. Do not assume the PXS-Rewards-Engine rate-limit RPC protects this project; it is a separate Supabase project.
- Inspect file signatures/content in a trusted server-side workflow if the application accepts untrusted CV uploads.
- Approve a retention and deletion schedule for job applications and CVs before collecting at scale.
- Consider explicitly placing `pg_catalog` first in the function search path in a separate tested migration.

## 5. Current decision

**No production changes made.** No grant was revoked, no function definition was altered, no user data was queried, no job application was submitted, and no storage object was uploaded or deleted.

The function should remain available to authenticated members while the focused tests are prepared. Treat the advisor warning as an item requiring validation and documented acceptance, not as a reason to break the member application flow.
