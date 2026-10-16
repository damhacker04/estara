import { spawnSync } from 'node:child_process';
import { appendFileSync } from 'node:fs';
import { decideAudit, readAudit } from './audit-policy.mjs';
import { verifyProductionGraph, verifyRuntime } from './runtime-check.mjs';

function pnpm(args) {
  // Invoked by `pnpm security:check`; no shell or interpolated command strings.
  if (!process.env.npm_execpath) throw new Error('Run this check with pnpm security:check.');
  return spawnSync(process.execPath, [process.env.npm_execpath, ...args], {
    encoding: 'utf8',
    timeout: 120_000,
    maxBuffer: 16 * 1024 * 1024,
  });
}

function report(message) {
  console.log(message);
  if (process.env.GITHUB_STEP_SUMMARY) {
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${message}\n\n`);
  }
}

try {
  const production = readAudit(pnpm(['audit', '--prod', '--json']));
  if (production.advisories.length)
    throw new Error('Production audit failed; no exceptions allowed.');
  report('Production audit: PASS — no known vulnerabilities reported.');

  const full = readAudit(pnpm(['audit', '--json']));
  for (const advisory of full.advisories) {
    // JSON quoting prevents advisory text from becoming a workflow command.
    report(
      `Audit finding: ${JSON.stringify({ id: advisory.github_advisory_id, package: advisory.module_name, severity: advisory.severity, findings: advisory.findings })}`,
    );
  }

  const graph = pnpm(['list', '--prod', '--depth', 'Infinity', '--json']);
  if (graph.error || graph.signal || graph.status !== 0)
    throw new Error('Production dependency listing failed.');
  verifyProductionGraph(JSON.parse(graph.stdout));
  const runtime = verifyRuntime('.next');
  report(
    `Runtime verification: PASS — ${runtime.traces} traces, ${runtime.tracedFiles} traced file entries, ${runtime.bundles} bundles inspected; no braces dependency identified.`,
  );

  decideAudit({
    production,
    full,
    runtimeVerified: true,
  });
  report('Full dependency audit: PASS — no known vulnerabilities reported.');
} catch (error) {
  console.error(`Security check FAILED: ${error.message}`);
  process.exitCode = 1;
}
