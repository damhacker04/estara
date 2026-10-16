# Security baseline

## Browser protection

`next.config.ts` applies CSP, anti-framing, nosniff, an explicit referrer policy,
and restrictions on camera, microphone and geolocation to every route.
Staging remains public. Its noindex metadata is unchanged and is not access control.
HTTPS redirects and HSTS remain managed by Vercel.

The CSP permits local assets, data/blob images and the inline scripts/styles needed
by statically rendered Next.js pages and GSAP. Development additionally permits
eval and loopback WebSocket connections for debugging/HMR. Production does not.
This is a compatibility baseline, not a strict nonce/hash CSP: inline script
injection is not fully mitigated. Adopting nonces requires reviewing dynamic
rendering and caching; do not introduce a fixed nonce or block the existing intro.
Review the policy when adding Sanity images, analytics, embeds or other services.
External WhatsApp/Instagram navigation remains allowed.

## Automated checks

`.github/workflows/security.yml` runs on pushes to dev/main, pull requests and
manual dispatch. Production and full dependency audits fail on reported findings
or registry errors. Gitleaks scans fetched Git history with redacted output, a
read-only mount and no container network. CI installation disables lifecycle
scripts; the separate quality workflow continues to validate the normal build.
These checks only become active on GitHub after the workflow is pushed.

## Outstanding dependency advisory — 2026-10-16

- `braces@3.0.3`, CVE-2026-93687 / GHSA-vfj7-8cjw-p6xm.
- Path: eslint-config-next → @next/eslint-plugin-next → fast-glob → micromatch → braces.
- Development/lint tooling; the production dependency audit does not include it.
- Deeply nested untrusted patterns can terminate a Node process. No visitor-input
  path into this dependency has been identified in this app.
- The advisory and registry currently list no patched release. Keep tooling
  inputs trusted and review the upstream chain when a fix becomes available.
- This finding is **not fixed or suppressed**. The full dependency CI audit is
  expected to fail until it is resolved. Do not use audit ignore-unfixable or
  force an incompatible dependency version just to make the check green.

Reference: <https://github.com/advisories/GHSA-vfj7-8cjw-p6xm>.

## Future CMS

Before enabling Sanity, review dataset visibility, least-privilege tokens and
write access. Never expose a write token through NEXT_PUBLIC variables or client
props. Revisit CSP asset origins and validate any new server-side input paths.

## Local verification — 2026-10-16

- Typecheck, ESLint, Prettier and the production build pass. Routes remain static.
- Production HTTP checks confirm the five security headers on `/`, `/about`
  (redirect), a missing route (404), and the public favicon. The production CSP
  excludes unsafe-eval; the development response retains its debugging allowance.
- Production browser checks cover desktop intro, gallery, album and zoom, plus
  the automatic mobile intro, album return and mobile navigation at 430 × 932.
  No console warnings/errors or CSP violations were recorded during those checks;
  after mobile album return, the dialog is closed, scrollY is zero, images are
  loaded and there is no horizontal page overflow. UI source/CSS was not edited.
- Production audit: no known findings. Full audit: the one High braces advisory
  above remains outstanding.
- Official Gitleaks 8.30.1 Windows binary, verified against release SHA-256
  checksums: 30 Git commits scanned, no leaks found. The Linux Docker job itself
  has not run locally because the Docker daemon is unavailable; GitHub Actions
  has not run because these changes have not been pushed.
- No changes to staging access, deployment, commits or remote branches.
