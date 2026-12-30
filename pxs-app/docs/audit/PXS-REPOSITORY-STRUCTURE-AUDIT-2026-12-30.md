# Repository Structure Audit — 2026-12-30

## Scope

Read-only review of the GitHub tree and selected application configuration/source files, followed by a repository-structure cleanup. This is not a live penetration test, production browser test, or verification of live Supabase settings.

## Completed cleanup

- Kept `pxs-app/` as the single canonical application source directory.
- Removed `pxs-app-v2/pxs-app/` after comparing all 247 tracked files against `pxs-app/`: every corresponding file had the same Git blob SHA.
- Retained `pxs-app-v2.zip` as the original uploaded archive for rollback/reference.
- Removed the one-time extraction workflows after extraction was complete.
- Replaced the root placeholder README with repository layout and Cloudflare Pages build instructions.
- Added `.github/workflows/pxs-app-ci.yml` at the repository's recognized workflow location. The previous CI workflow lived under `pxs-app/.github/workflows/`, which GitHub Actions does not automatically discover as a repository workflow.

## Validation now wired into CI

The root CI workflow runs from `pxs-app/` and checks:

1. `npm ci`
2. `npm test` (JavaScript syntax, local links, app/security contracts and community-feed pagination)
3. Deno type checks for the rewards and community Edge Functions
4. `npm run build`
5. Required built route checks

The CI result should be checked in GitHub Actions before treating the cleanup as fully validated.

## Findings and cautions

### Deployment configuration

The application build script writes the Pages artifact to `pxs-app/dist/`. Configure Cloudflare Pages with root directory `pxs-app`, build command `npm run build`, and output directory `dist`. Do not point Pages at the repository root or at the retained ZIP.

`pxs-app/wrangler.jsonc` configures the separate `pxs-guide-ai` Worker (including an AI binding and rate limiter); it is not the static Pages build configuration. Keep Worker deployment separate from Pages deployment.

### Security and production readiness

- `.env.example` contains placeholders; continue keeping real secrets out of Git.
- The static source review does not prove that live Supabase RLS policies, auth provider settings, Edge Function secrets, or Cloudflare bindings are correct.
- Existing security documentation records outstanding checks including leaked-password protection, migration-ledger reconciliation, cross-user RLS testing, email/OAuth testing and device/browser smoke tests. These require owner-approved access and test accounts.
- The site's CSP still permits inline styles, and the pinned Supabase CDN script was previously noted as lacking Subresource Integrity. Review these before making a strict production security claim.
- The app documentation correctly distinguishes off-chain `PXS_CREDIT` rewards from ERC-20 tokens. Preserve that distinction; no on-chain transferability or token value should be implied by UI credits.

## Final assessment

The repository layout is now unambiguous and the automated checks are placed where GitHub Actions can discover them. This structural cleanup is not a declaration of production readiness. Confirm the new CI run and perform live environment, authentication, authorization, database and mobile-device tests before launch.
