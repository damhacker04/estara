// Fail closed on process/registry errors, changed report formats or suppressed findings.
export function readAudit(result) {
  if (result.error || result.signal || ![0, 1].includes(result.status)) {
    throw new Error('Audit process failed.');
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

export function decideAudit({ production, full, runtimeVerified }) {
  if (production.advisories.length)
    throw new Error('Production vulnerabilities are never excepted.');
  if (full.advisories.length) throw new Error('Dependency vulnerabilities are never excepted.');
  if (runtimeVerified !== true) throw new Error('Runtime verification is required.');
  return { excepted: false };
}
