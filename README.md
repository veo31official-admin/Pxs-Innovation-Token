# PXS Innovation Token

The canonical application source lives in **`pxs-app/`**.

## Cloudflare Pages

Configure the Pages project with:

- **Root directory:** `pxs-app`
- **Build command:** `npm run build`
- **Build output directory:** `dist`
- **Node.js:** 20 or newer

The build script copies the public HTML routes, assets, service worker, manifest, headers and redirects into `pxs-app/dist/`.

## Local validation

From the `pxs-app/` directory:

```bash
npm ci
npm test
npm run build
```

The GitHub Actions workflow at `.github/workflows/pxs-app-ci.yml` runs the same checks for changes to the application.

## Project structure

- `pxs-app/` — canonical web application, static assets, scripts and Cloudflare Worker sources
- `pxs-app/supabase/migrations/` — ordered database migrations (review and back up live projects before applying)
- `pxs-app/supabase/functions/` — Supabase Edge Functions
- `pxs-app/workers/` — Cloudflare Worker source
- `pxs-app/docs/` — setup, policy, audit and project documentation
- `pxs-app-v2.zip` — original uploaded source archive retained for reference

The extracted duplicate under `pxs-app-v2/pxs-app/` was removed after verifying that all 247 files exactly matched the canonical `pxs-app/` tree by Git blob SHA.

## Security and project status

- Never commit real `.env`, service-role keys, private keys, passwords or wallet seed phrases.
- Browser Supabase configuration must use only the public publishable/anon key.
- Off-chain `PXS_CREDIT` rewards are not ERC-20 tokens and must not be represented as transferable on-chain assets.
- This is an independent project and is not an official government Pax Silica program.
- Passing automated checks does not establish production readiness. Live authentication, RLS isolation, database migration reconciliation, wallet safety, provider configuration and device smoke tests require separate verification.
