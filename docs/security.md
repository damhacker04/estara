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
fails except for the narrowly scoped, temporary staging acceptance below.
Registry/process errors, malformed reports and suppressed findings fail closed.
Gitleaks continues scanning fetched Git history with redacted output, a read-only
mount and no container network. CI installation disables lifecycle scripts; the
separate quality workflow continues to validate typecheck, lint, format and build.
Local workflow changes only take effect on GitHub after they are pushed.

## Outstanding dependency advisory — 2026-10-16

- `braces@3.0.3`, CVE-2026-93687 / GHSA-vfj7-8cjw-p6xm.
- Path: eslint-config-next → @next/eslint-plugin-next → fast-glob → micromatch → braces.
- Development/lint tooling; the production dependency audit does not include it.
- Deeply nested untrusted patterns can terminate a Node process. No visitor-input
  path into this dependency has been identified in this app.
- The advisory and registry currently list no patched release. Keep tooling
  inputs trusted and review the upstream chain when a fix becomes available.
- This finding is **not fixed**. It remains visible in audit output and is only
  temporarily accepted under the conditions below. Do not add global pnpm audit
  ignores, ignore-unfixable or continue-on-error, or force incompatible versions.

Reference: <https://github.com/advisories/GHSA-vfj7-8cjw-p6xm>.

## Temporary staging risk acceptance

Authorized by the repository owner on 16 October 2026. Owner: **damhacker04**.
Reason: allow staging review while the lint-only dependency has no upstream fix.
The remaining risk is a tooling process crash from malicious nested glob input;
lint patterns and configuration must remain reviewed/trusted. This is not a claim
that the vulnerability is fixed or that all development dependencies are harmless.

The exception is implemented in `scripts/security/audit-policy.mjs`. Every condition
must hold:

- The GitHub event is `pull_request`, and both `GITHUB_BASE_REF` and the event
  payload identify `staging` in this repository. Push, manual dispatch, PRs to
  main/dev, pull_request_target and merge_group do not receive this exception.
- The time is before **31 October 2026 00:00 WIB**, equivalent to the exclusive
  UTC cutoff `2026-10-30T17:00:00Z`. It covers the entire day of 30 October in Jakarta.
- The production audit has zero findings, with a successful audit process.
- The full audit has exactly one High advisory: `GHSA-vfj7-8cjw-p6xm`,
  `CVE-2026-93687`, package `braces`, installed version `3.0.3`, and exactly the
  dependency path documented above. Additional advisories, paths or versions fail.
- The advisory still reports no patched version (`<0.0.0`). An updated patch
  declaration requires review/update instead of silently continuing the exception.
- The production dependency graph contains no braces package. Fresh Next.js
  server and route traces, their symlink targets and generated server/client
  bundles pass the runtime verification. Missing/unsupported evidence fails.

The original finding and a clearly marked **not fixed** warning remain in the job
log and GitHub job summary, including owner and expiry. No branch protection or
GitHub merge permissions are changed. Secret scanning and quality checks remain
independent and retain their existing failure behavior.

Push checks will therefore still be red for this finding, even when the staging
PR check passes. Configure/review required checks separately if GitHub rules require
both runs; do not bypass unrelated failures. This task does not change those rules.

Time is checked **when CI runs**. GitHub does not retroactively expire a previously
green check. Rerun checks on the latest commit immediately before merge, especially
on/after the deadline; a rerun at or beyond the cutoff fails while braces remains.
Remove the exception as soon as the dependency is fixed or replaced. No automatic
extension is permitted. This is a staging allowance, not production approval.

### Verification for this change

- Fresh local production build: six Next.js runtime traces with 1,568 file entries
  and 91 JS/map bundle files inspected; no reference to the vulnerable braces
  dependency identified. The production dependency graph also excludes braces.
- Source inspection found no imports of braces/micromatch/fast-glob/ESLint in
  application source. The dependency is reached through eslint-config-next.
- These are local production build/tracing results, not an inspection of the live
  Vercel deployment archive. Static tracing and reference scanning have limits;
  CI repeats the checks for each new build to catch changes in dependency scope.
- Tests cover the exact acceptance, different event/base/repository, production
  exposure, new advisories at every severity, version/path changes, patch availability,
  registry/process/JSON errors, missing or contaminated runtime artifacts, and the
  WIB expiry boundary. A clean audit succeeds after expiry without any exception.
- End-to-end local simulations using real pnpm audit output: staging PR passes
  with the explicit warning; push fails for the same advisory. The new workflow
  has not been run remotely because no commit or push was made in this task.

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
