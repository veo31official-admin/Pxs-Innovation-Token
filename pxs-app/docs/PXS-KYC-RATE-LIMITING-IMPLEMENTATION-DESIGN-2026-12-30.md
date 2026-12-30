# PXS KYC Rate-Limiting — Implementation Design and Safety Gate

**Status:** Design only — not deployed
**Date:** 2026-12-30
**Target:** `PXS-Rewards-Engine` / `pxs-kyc`
**Current live function:** version 3 (ACTIVE)
**Collection state:** `prepare_upload` and `submit` return HTTP 503 while privacy approval is pending.

## 1. Verified current state

Read-only inspection of the connected Supabase projects confirmed:

- `PXS-Rewards-Engine` (`marhvonpjcovnfhhvisk`) is ACTIVE_HEALTHY.
- `Pxs-Users` (`erwampzcvcsmftfqjwyi`) is ACTIVE_HEALTHY and is the identity Auth project used by the KYC function.
- The KYC function runs in PXS-Rewards-Engine and verifies the bearer session against Pxs-Users Auth.
- The existing private table `private.pxs_api_rate_limits` has columns `user_id uuid`, `action text`, `window_started_at timestamptz`, and `request_count integer`; its primary key is `(user_id, action)`.
- The deployed function does not currently read or update that table.
- The live KYC collection guard remains in place. Do not remove it as part of rate-limit work.

## 2. Required design

Rate limits must be enforced server-side and atomically. A read-then-write sequence from the Edge Function is not acceptable because concurrent requests can race.

Implement a narrowly scoped database operation that atomically increments a user's action counter within a fixed time window and returns whether the request is allowed. The database operation must:

- Use the authenticated user UUID supplied by the already-authenticated Edge Function, never a client-supplied user ID.
- Validate the action against a fixed allowlist (for example: `status`, `prepare_upload`, `submit`, `admin_list`, `admin_decide`).
- Apply conservative per-action limits and a fixed window; exact values must be reviewed before activation.
- Use an atomic upsert against the existing `(user_id, action)` key.
- Return only an allow/deny result and, if useful, a retry delay. Never return identity data.
- Be callable only by the service role / trusted server path. Revoke execution from `PUBLIC`, `anon`, and `authenticated`; do not expose the rate-limit table to browser roles.
- Set a fixed `search_path` and schema-qualify referenced objects if a privileged function is necessary.
- Avoid logging request bodies, identity fields, document paths, access tokens, or signed URLs.

The Edge Function should apply limits after successful session verification and before action-specific database/storage work. Admin actions should have separate, stricter limits. A denied request should return HTTP 429 with a generic message and a bounded `Retry-After` value.

## 3. Identity and abuse considerations

Per-user limits do not stop an attacker from creating many accounts. Before collection is ever reopened, separately assess platform-level/IP-based protection at the edge, account creation abuse controls, alerting, and operational response. Do not trust arbitrary forwarded-IP headers unless they are supplied by a trusted proxy and verified.

The function currently sets `verify_jwt: false` because it performs its own bearer-token verification against the separate Pxs-Users Auth project. Preserve that architecture unless a reviewed migration changes it; do not disable the in-function authentication check.

## 4. Required tests

Before deployment, test in a non-production environment using synthetic users only:

1. First request in a window is allowed.
2. Requests up to the configured threshold are allowed.
3. The next request is denied with HTTP 429.
4. A request after window expiry is allowed and starts a new window.
5. Concurrent requests cannot exceed the threshold.
6. Users have isolated counters.
7. Actions have isolated counters and unknown actions are rejected.
8. Anonymous, invalid-session, and forged-user-ID attempts cannot consume or bypass another user's quota.
9. A database error fails closed for sensitive actions; it must not silently disable throttling.
10. Admin endpoints receive independent limits.
11. KYC `prepare_upload` and `submit` continue returning HTTP 503 while the privacy gate is closed.
12. No test uploads or retains real identity documents.

## 5. Deployment sequence and approval gates

1. Confirm the API exposure/configuration for the `private` schema and choose a secure RPC invocation path. Do not assume a private-schema RPC is reachable through PostgREST.
2. Create a reviewed migration for the atomic rate-limit operation, with least-privilege grants.
3. Test the migration and concurrent behavior in staging.
4. Update the Edge Function to enforce limits and add regression tests.
5. Deploy only after staging verification and explicit production-change approval.
6. Re-read the live function version and test expected HTTP behavior.
7. Keep collection closed until the privacy notice, lawful basis/purpose, retention period, deletion workflow, reviewer access, and appeals process are approved.

## 6. Explicit non-actions

This design document does not create or alter database objects, change grants, deploy an Edge Function, enable KYC collection, process applicant data, or authorize a production schema change. No retention duration is proposed because it must be determined and approved by the responsible organization with appropriate privacy/legal review.
