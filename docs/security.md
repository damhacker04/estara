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
manual dispatch. It tests the audit policy, builds fresh production artifacts,
then runs `pnpm security:check`. Production findings always fail. The full audit
requires zero findings at every severity, including development tooling.
Registry/process errors, malformed reports and suppressed findings fail closed.
Gitleaks continues scanning fetched Git history with redacted output, a read-only
mount and no container network. CI installation disables lifecycle scripts; the
separate quality workflow continues to validate typecheck, lint, format and build.
Local workflow changes only take effect on GitHub after they are pushed.

## Dependency remediation — 2026-10-16

The former braces staging exception has been removed after replacing the affected
dependencies. Neither production nor development findings are accepted on any
branch. Regression tests explicitly reject the former exact exception.

Sanity CLI dependency fixes and their reproducible pnpm patches are documented in
[sanity-dependencies.md](sanity-dependencies.md). The audit gate still checks
registry/process failures, report consistency, suppressed findings, the production
dependency graph, and fresh runtime traces/bundles. No audit ignore or severity
threshold has been introduced.

## Sanity foundation

Studio now uses staging with editor login. Continue reviewing dataset visibility,
least-privilege roles and write access before production. Never expose a write token through NEXT_PUBLIC variables or client
props. Revisit CSP asset origins and validate any new server-side input paths.

## Frontend baseline verification — 2026-10-16

The frontend checks below were recorded during the earlier security baseline;
current dependency-specific checks are in the remediation document linked above.

- Typecheck, ESLint, Prettier and the production build pass. Routes remain static.
- Production HTTP checks confirm the five security headers on `/`, `/about`
  (redirect), a missing route (404), and the public favicon. The production CSP
  excludes unsafe-eval; the development response retains its debugging allowance.
- Production browser checks cover desktop intro, gallery, album and zoom, plus
  the automatic mobile intro, album return and mobile navigation at 430 × 932.
  No console warnings/errors or CSP violations were recorded during those checks;
  after mobile album return, the dialog is closed, scrollY is zero, images are
  loaded and there is no horizontal page overflow. UI source/CSS was not edited.
- Production and full audits: zero known findings after the dependency remediation.
  The former staging exception is no longer available.
- Official Gitleaks 8.30.1 Windows binary, verified against release SHA-256
  checksums: 30 Git commits scanned, no leaks found. The Linux Docker job itself
  has not run locally because the Docker daemon is unavailable; GitHub Actions
  has not run because these changes have not been pushed.
- No changes to staging access, deployment, commits or remote branches.
