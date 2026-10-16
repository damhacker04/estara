import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { verifyProductionGraph, verifyRuntime } from './runtime-check.mjs';

function fixture(t) {
  const directory = mkdtempSync(join(tmpdir(), 'estara-runtime-test-'));
  t.after(() => {
    assert.equal(dirname(directory), tmpdir());
    rmSync(directory, { recursive: true, force: true });
  });
  const write = (relative, value) => {
    const path = join(directory, relative);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, typeof value === 'string' ? value : JSON.stringify(value));
  };
  write('BUILD_ID', 'test-build');
  write('server/app-paths-manifest.json', { '/page': 'app/page.js' });
  for (const trace of [
    'next-server.js.nft.json',
    'next-minimal-server.js.nft.json',
    'server/app/page.js.nft.json',
  ]) {
    write(trace, { files: ['node_modules/next/server.js'] });
  }
  write('server/app/page.js', 'console.log("page");');
  write('static/chunks/app.js', 'console.log("client");');
  return { directory, write };
}

test('runtime verifier checks server and all route traces plus client bundles', (t) => {
  const { directory, write } = fixture(t);
  assert.deepEqual(verifyRuntime(directory), { traces: 3, tracedFiles: 3, bundles: 2 });
  write('server/app-paths-manifest.json', {
    '/page': 'app/page.js',
    '/api/test': 'app/api/test/route.js',
  });
  assert.throws(() => verifyRuntime(directory), /Missing runtime trace/);
});

test('braces in traces, symlink targets or bundles rejects the exception', async (t) => {
  for (const file of [
    '../../node_modules/.pnpm/braces@3.0.3/node_modules/braces/index.js',
    '..\\node_modules\\braces\\index.js',
    '../../node_modules/micromatch/index.js',
    '../../node_modules/fast-glob/index.js',
  ]) {
    await t.test(file, (t) => {
      const { directory, write } = fixture(t);
      write('server/app/page.js.nft.json', { files: [file] });
      assert.throws(() => verifyRuntime(directory), /runtime traces/);
    });
  }
  const { directory, write } = fixture(t);
  write('next-server.js.nft.json', { files: ['safe'], symlinks: [[0, 'node_modules/next']] });
  assert.equal(verifyRuntime(directory).traces, 3);
  write('next-server.js.nft.json', { files: ['safe'], symlinks: [[0, 'node_modules/braces']] });
  assert.throws(() => verifyRuntime(directory), /runtime traces/);
  write('next-server.js.nft.json', { files: ['safe'], symlinks: { 0: 'node_modules/braces' } });
  assert.throws(() => verifyRuntime(directory), /runtime traces/);
  write('next-server.js.nft.json', { files: ['safe'] });
  write('static/chunks/app.js', 'require("braces/lib/parse")');
  assert.throws(() => verifyRuntime(directory), /production bundle/);
});

test('missing build, malformed or unsupported trace formats fail closed', (t) => {
  const { directory, write } = fixture(t);
  for (const invalid of [
    'not JSON',
    { files: [] },
    { files: [null] },
    { files: ['safe'], additionalRoots: [] },
  ]) {
    write('next-server.js.nft.json', invalid);
    assert.throws(() => verifyRuntime(directory));
  }
  write('BUILD_ID', '');
  assert.throws(() => verifyRuntime(directory), /build ID/);
});

test('production graph rejects direct, transitive, optional and aliased braces', () => {
  verifyProductionGraph([{ name: 'estara', dependencies: { next: { version: '16.4.0' } } }]);
  for (const graph of [
    [{ name: 'estara', dependencies: { braces: { version: '3.0.3' } } }],
    [{ name: 'estara', dependencies: { other: { dependencies: { braces: {} } } } }],
    [{ name: 'estara', optionalDependencies: { braces: {} } }],
    [{ name: 'estara', dependencies: { alias: { name: 'braces' } } }],
    [],
    {},
  ]) {
    assert.throws(() => verifyProductionGraph(graph));
  }
});
