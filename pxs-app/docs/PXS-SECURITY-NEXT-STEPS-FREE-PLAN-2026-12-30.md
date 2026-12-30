# PXS Security Next Steps — Free-Plan Controls

**Prepared:** 2026-12-30  
**Status:** Operational backlog; no legal or security certification  
**Scope:** Pxs-Users authentication, PXS KYC privacy controls, and safe pre-release testing.

## 1. Leaked-password protection — unavailable on the current plan

Supabase's breached-password screening is reported as a Pro-plan-and-above feature. The project owner has confirmed that the account is not upgraded, so this control cannot currently be enabled. Do not describe it as enabled or treat this limitation as a release blocker that can be bypassed.

### Compensating controls while on the current plan

- Keep Supabase's built-in password policy at the strongest settings available on the current plan (minimum length and supported complexity rules); verify the actual dashboard configuration rather than assuming defaults.
- Require email verification before granting sensitive account capabilities, if compatible with the current product flow.
- Keep MFA strongly recommended and require it for privileged/admin accounts wherever supported.
- Rate-limit login, password-reset, OTP, and account-recovery flows server-side; return generic authentication errors to reduce account enumeration.
- Never log passwords, reset tokens, OTPs, bearer tokens, or recovery codes.
- Encourage unique passwords and password-manager use in onboarding/help text.
- Monitor authentication failures and suspicious recovery activity using available logs and alerts.
- Reassess breached-password screening if the project later upgrades or adopts a separately reviewed authentication control.

These controls reduce risk but do **not** provide the same breached-password screening. Record the gap as accepted temporarily by the project owner, with a review date, rather than claiming parity.

### Required verification before release

- [ ] Inspect and record the actual password policy settings in Pxs-Users.
- [ ] Test sign-up, email verification, sign-in, password change, and password reset with synthetic accounts.
- [ ] Confirm generic error behavior and rate limits without locking out legitimate users.
- [ ] Confirm MFA enrollment and recovery behavior for privileged accounts.
- [ ] Record the remaining breached-password screening gap in the release register.

## 2. KYC remains closed

The production KYC Edge Function has per-user action throttles, but KYC upload preparation and submission still return HTTP 503 while privacy approval is pending. Do not remove this guard.

No real KYC submissions or document objects were present at the last verification. Do not create real applicant records for testing.

## 3. Safe deletion workflow — design and synthetic test plan only

Do not implement or run destructive production deletion until the project owner and qualified privacy reviewer approve the final retention schedule, legal basis, exceptions, and notice.

The implementation should eventually coordinate:
1. Identify eligible records using an approved retention rule and explicit legal-hold exclusion.
2. Mark a record as deletion-pending with a non-sensitive operation identifier.
3. Delete its object from the private `kyc-documents` bucket.
4. Delete or irreversibly minimize the corresponding database fields according to the approved policy.
5. Record minimal outcome metadata only (operation ID, record reference, category, timestamp, result); never copy identity values or signed URLs into logs.
6. Retry transient failures idempotently and alert an authorized operator after bounded retries.
7. Verify that deleted records and files cannot be retrieved through applicant or admin paths.

### Synthetic test cases required

- Object and row both exist; deletion succeeds.
- Object is already absent; retry remains successful and idempotent.
- Database row is already absent; retry does not recreate it.
- Storage deletion fails transiently; retry completes without exposing the document.
- Database minimization/deletion fails after object deletion; operation remains safely retryable and alerts an operator.
- A legal-hold record is excluded.
- A record outside the approved retention window is excluded.
- A user/admin cannot retrieve the deleted object or obtain a fresh signed URL.
- Logs contain no legal name, date of birth, address, ID number, document path, signed URL, access token, or document contents.
- Repeated execution does not alter unrelated users' records.

All tests must use synthetic IDs and synthetic files in an isolated test project/bucket. No production destructive test.

## 4. Job-application RPC follow-up

The live `pxs_submit_job_application` function is SECURITY DEFINER and has a fixed search_path and authenticated-only execution. Do not revoke execution or change its security mode without validating the frontend submission path and table/storage privilege model.

Before release, test with synthetic users:
- Caller can attach only files under their own UID folder.
- Another user's file path is rejected.
- Missing, oversized, and disallowed file types are rejected by the upload and server validation layers.
- Invalid role/work-mode values and malformed contact fields are rejected.
- Duplicate submissions and rapid repeat submissions are handled safely.
- The function cannot be used anonymously and cannot insert on behalf of another member.
- Errors do not disclose internal database or storage details.

## 5. Release gates

- [ ] KYC privacy notice, purpose/lawful-basis mapping, retention schedule, reviewer access, appeals, and deletion workflow approved.
- [ ] Synthetic deletion tests pass in isolation.
- [ ] Job-application RPC tests pass.
- [ ] Available password controls and authentication rate limits verified.
- [ ] Breached-password screening limitation documented until plan upgrade or separately reviewed alternative.
- [ ] Production release explicitly approved by the project owner.

**Non-actions in this document:** no production data deletion, no KYC reopening, no password-setting change, no plan upgrade, no Safe creation, and no token transaction.
