import assert from 'node:assert/strict';
import test from 'node:test';
import { decideAudit, readAudit } from './audit-policy.mjs';

function result(advisories = []) {
  const counts = { info: 0, low: 0, moderate: 0, high: 0, critical: 0 };
  for (const advisory of advisories) counts[advisory.severity]++;
  return {
    status: advisories.length ? 1 : 0,
    stdout: JSON.stringify({
      advisories: Object.fromEntries(advisories.map((value, index) => [index, value])),
      metadata: { vulnerabilities: counts },
      muted: [],
    }),
  };
}

const formerException = {
  github_advisory_id: 'GHSA-vfj7-8cjw-p6xm',
  url: 'https://github.com/advisories/GHSA-vfj7-8cjw-p6xm',
  module_name: 'braces',
  severity: 'high',
  cves: ['CVE-2026-93687'],
  vulnerable_versions: '<=3.0.3',
  patched_versions: '<0.0.0',
  findings: [
    {
      version: '3.0.3',
      paths: ['.>eslint-config-next>@next/eslint-plugin-next>fast-glob>micromatch>braces'],
    },
  ],
};
const clean = () => ({
  production: readAudit(result()),
  full: readAudit(result()),
  runtimeVerified: true,
});

test('clean audits pass only with verified runtime', () => {
  assert.deepEqual(decideAudit(clean()), { excepted: false });
  for (const runtimeVerified of [false, undefined, 'true']) {
    assert.throws(() => decideAudit({ ...clean(), runtimeVerified }), /Runtime verification/);
  }
});

test('production and development findings at every severity fail', () => {
  for (const scope of ['production', 'full']) {
    for (const severity of ['info', 'low', 'moderate', 'high', 'critical']) {
      assert.throws(
        () =>
          decideAudit({
            ...clean(),
            [scope]: readAudit(result([{ ...formerException, severity }])),
          }),
        /never excepted/,
      );
    }
  }
});

test('former braces exception cannot pass even with its original staging context', () => {
  for (const isStagingPr of [true, false]) {
    assert.throws(
      () =>
        decideAudit({
          ...clean(),
          full: readAudit(result([formerException])),
          isStagingPr,
          now: new Date('2026-10-16T00:00:00Z'),
        }),
      /never excepted/,
    );
  }
});

test('registry/process errors, suppression and inconsistent reports fail closed', () => {
  const cleanResult = result();
  for (const invalid of [
    { ...cleanResult, error: new Error('network unavailable') },
    { ...cleanResult, signal: 'SIGTERM' },
    { ...cleanResult, status: 2 },
    { ...cleanResult, status: 1 },
    { ...cleanResult, stdout: 'not JSON' },
    { ...cleanResult, stdout: JSON.stringify({ error: { code: 'ECONNRESET' } }) },
    {
      ...cleanResult,
      stdout: JSON.stringify({ ...JSON.parse(cleanResult.stdout), error: 'registry failure' }),
    },
    {
      ...cleanResult,
      stdout: JSON.stringify({ ...JSON.parse(cleanResult.stdout), muted: ['hidden'] }),
    },
    { ...result([formerException]), status: 0 },
  ])
    assert.throws(() => readAudit(invalid));
  const mismatched = JSON.parse(result([formerException]).stdout);
  mismatched.metadata.vulnerabilities.high = 0;
  assert.throws(() => readAudit({ status: 1, stdout: JSON.stringify(mismatched) }));
});
