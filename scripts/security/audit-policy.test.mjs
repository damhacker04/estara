import assert from 'node:assert/strict';
import test from 'node:test';
import { decideAudit, exception, readAudit, stagingPullRequest } from './audit-policy.mjs';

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

function finding() {
  return {
    github_advisory_id: exception.ghsa,
    url: `https://github.com/advisories/${exception.ghsa}`,
    module_name: 'braces',
    severity: 'high',
    cves: [exception.cve],
    vulnerable_versions: '<=3.0.3',
    patched_versions: '<0.0.0',
    findings: [{ version: '3.0.3', paths: [exception.path] }],
  };
}

function context(advisories = [finding()]) {
  return {
    production: readAudit(result()),
    full: readAudit(result(advisories)),
    isStagingPr: true,
    runtimeVerified: true,
    now: new Date('2026-10-16T00:00:00Z'),
  };
}

test('only the exact unpatched finding is excepted with verified runtime', () => {
  assert.deepEqual(decideAudit(context()), { excepted: true });
});

test('expiry is the end of 30 October in Jakarta, not UTC', () => {
  assert.equal(
    decideAudit({ ...context(), now: new Date('2026-10-30T16:59:59.999Z') }).excepted,
    true,
  );
  for (const date of ['2026-10-30T17:00:00Z', '2026-10-31T00:00:00Z', 'invalid']) {
    assert.throws(() => decideAudit({ ...context(), now: new Date(date) }));
  }
});

test('other targets, missing runtime evidence and production findings fail', () => {
  assert.throws(() => decideAudit({ ...context(), isStagingPr: false }));
  assert.throws(() => decideAudit({ ...context(), runtimeVerified: false }));
  assert.throws(() => decideAudit({ ...context(), production: readAudit(result([finding()])) }));
});

test('another vulnerability at any severity fails alongside the excepted finding', () => {
  for (const severity of ['info', 'low', 'moderate', 'high', 'critical']) {
    assert.throws(() =>
      decideAudit(context([finding(), { ...finding(), github_advisory_id: 'OTHER', severity }])),
    );
  }
});

test('changed ID, package, version, path, severity or available patch requires review', () => {
  const mutations = [
    (a) => (a.github_advisory_id = 'OTHER'),
    (a) => (a.url = 'https://example.com'),
    (a) => (a.cves = ['OTHER']),
    (a) => (a.module_name = 'other'),
    (a) => (a.findings[0].version = '3.0.2'),
    (a) => (a.findings[0].paths = ['.>braces']),
    (a) => a.findings[0].paths.push('.>other>braces'),
    (a) => a.findings.push({ version: '3.0.3', paths: [exception.path] }),
    (a) => (a.findings = []),
    (a) => (a.patched_versions = '>=3.0.4'),
    (a) => (a.vulnerable_versions = '<=3.0.4'),
    (a) => (a.severity = 'critical'),
  ];
  for (const mutate of mutations) {
    const advisory = finding();
    mutate(advisory);
    assert.throws(() => decideAudit(context([advisory])));
  }
});

test('clean reports pass without an exception, even after expiry or outside staging', () => {
  assert.deepEqual(
    decideAudit({ ...context([]), isStagingPr: false, now: new Date('2027-01-01') }),
    { excepted: false },
  );
});

test('registry/process errors, suppression and inconsistent reports fail closed', () => {
  const clean = result();
  for (const invalid of [
    { ...clean, error: new Error('network unavailable') },
    { ...clean, signal: 'SIGTERM' },
    { ...clean, status: 2 },
    { ...clean, status: 1 },
    { ...clean, stdout: 'not JSON' },
    { ...clean, stdout: JSON.stringify({ error: { code: 'ECONNRESET' } }) },
    {
      ...clean,
      stdout: JSON.stringify({ ...JSON.parse(clean.stdout), error: 'registry failure' }),
    },
    { ...clean, stdout: JSON.stringify({ ...JSON.parse(clean.stdout), muted: ['hidden'] }) },
    { ...result([finding()]), status: 0 },
  ]) {
    assert.throws(() => readAudit(invalid));
  }
  const mismatched = JSON.parse(result([finding()]).stdout);
  mismatched.metadata.vulnerabilities.high = 0;
  assert.throws(() => readAudit({ status: 1, stdout: JSON.stringify(mismatched) }));
});

test('GitHub event and base branch must both identify a PR to this repository staging', () => {
  const env = {
    GITHUB_EVENT_NAME: 'pull_request',
    GITHUB_BASE_REF: 'staging',
    GITHUB_REPOSITORY: 'damhacker04/estara',
  };
  const event = {
    pull_request: { base: { ref: 'staging', repo: { full_name: env.GITHUB_REPOSITORY } } },
  };
  assert.equal(stagingPullRequest(env, event), true);
  for (const name of ['push', 'workflow_dispatch', 'pull_request_target', 'merge_group', '']) {
    assert.equal(stagingPullRequest({ ...env, GITHUB_EVENT_NAME: name }, event), false);
  }
  for (const base of ['main', 'dev', 'Staging', '']) {
    assert.equal(stagingPullRequest({ ...env, GITHUB_BASE_REF: base }, event), false);
    assert.equal(
      stagingPullRequest(env, {
        pull_request: { base: { ...event.pull_request.base, ref: base } },
      }),
      false,
    );
  }
  assert.equal(stagingPullRequest(env, null), false);
  assert.equal(stagingPullRequest({}, event), false);
  assert.equal(stagingPullRequest({ ...env, GITHUB_REPOSITORY: 'other/repo' }, event), false);
});
