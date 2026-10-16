export const exception = Object.freeze({
  ghsa: 'GHSA-vfj7-8cjw-p6xm',
  cve: 'CVE-2026-93687',
  version: '3.0.3',
  path: '.>eslint-config-next>@next/eslint-plugin-next>fast-glob>micromatch>braces',
  // Exclusive: 31 October 2026 00:00 WIB (UTC+7).
  expiresAt: '2026-10-30T17:00:00.000Z',
  owner: 'damhacker04',
});

// Fail closed on process/registry errors, changed report formats or suppressed findings.
export function readAudit(result) {
  if (result.error || result.signal || ![0, 1].includes(result.status)) {
    throw new Error('Audit process failed; no exception can be applied.');
  }
  const report = JSON.parse(result.stdout);
  const counts = report.metadata?.vulnerabilities;
  if (
    report.error ||
    !report.advisories ||
    typeof report.advisories !== 'object' ||
    Array.isArray(report.advisories) ||
    !counts ||
    !['info', 'low', 'moderate', 'high', 'critical'].every(
      (level) => Number.isInteger(counts[level]) && counts[level] >= 0,
    ) ||
    (report.muted !== undefined && (!Array.isArray(report.muted) || report.muted.length > 0))
  ) {
    throw new Error('Invalid or suppressed audit report; manual review required.');
  }
  const advisories = Object.values(report.advisories);
  const total = ['info', 'low', 'moderate', 'high', 'critical'].reduce(
    (sum, level) => sum + counts[level],
    0,
  );
  if (
    total !== advisories.length ||
    result.status !== (total === 0 ? 0 : 1) ||
    advisories.some((advisory) => !advisory || typeof advisory !== 'object')
  ) {
    throw new Error('Inconsistent audit result; manual review required.');
  }
  return { advisories, counts };
}

export function stagingPullRequest(env, event) {
  return Boolean(
    env.GITHUB_EVENT_NAME === 'pull_request' &&
    env.GITHUB_BASE_REF === 'staging' &&
    env.GITHUB_REPOSITORY &&
    event?.pull_request?.base?.ref === 'staging' &&
    event.pull_request.base.repo?.full_name === env.GITHUB_REPOSITORY,
  );
}

export function decideAudit({ production, full, isStagingPr, runtimeVerified, now = new Date() }) {
  if (production.advisories.length > 0) {
    throw new Error('Production vulnerabilities are never excepted.');
  }
  if (full.advisories.length === 0) return { excepted: false };
  const [advisory] = full.advisories;
  const eligible =
    isStagingPr &&
    runtimeVerified === true &&
    Number.isFinite(now.getTime()) &&
    now.getTime() < Date.parse(exception.expiresAt) &&
    full.advisories.length === 1 &&
    full.counts.high === 1 &&
    advisory.github_advisory_id === exception.ghsa &&
    advisory.url === `https://github.com/advisories/${exception.ghsa}` &&
    advisory.module_name === 'braces' &&
    advisory.severity === 'high' &&
    advisory.vulnerable_versions === '<=3.0.3' &&
    advisory.patched_versions === '<0.0.0' &&
    Array.isArray(advisory.cves) &&
    advisory.cves.length === 1 &&
    advisory.cves[0] === exception.cve &&
    Array.isArray(advisory.findings) &&
    advisory.findings.length === 1 &&
    advisory.findings[0].version === exception.version &&
    Array.isArray(advisory.findings[0].paths) &&
    advisory.findings[0].paths.length === 1 &&
    advisory.findings[0].paths[0] === exception.path;
  if (!eligible) {
    throw new Error('Dependency findings do not meet the temporary staging exception.');
  }
  return { excepted: true };
}
