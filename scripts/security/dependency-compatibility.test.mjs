import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import test from 'node:test';

// Resolve the real transitive dependency instances, not independent test copies.
const require = createRequire(import.meta.url);
const sanityRequire = createRequire(require.resolve('sanity'));
const cliRequire = createRequire(sanityRequire.resolve('@sanity/cli'));
const codegenEntry = cliRequire.resolve('@sanity/codegen');
const typeidRequire = createRequire(cliRequire.resolve('typeid-js'));
const frameworksDirectory = dirname(cliRequire.resolve('@vercel/frameworks'));
const eslintRequire = createRequire(require.resolve('eslint-config-next'));
const nextPluginDirectory = dirname(eslintRequire.resolve('@next/eslint-plugin-next'));
const codegen = await import(pathToFileURL(codegenEntry).href);

async function fixture(t) {
  const directory = await mkdtemp(join(tmpdir(), 'estara-dependency-test-'));
  t.after(async () => {
    assert.equal(dirname(directory), tmpdir());
    assert.ok(basename(directory).startsWith('estara-dependency-test-'));
    await rm(directory, { recursive: true, force: true });
  });
  return directory;
}

async function put(directory, path, content = '') {
  const file = join(directory, path);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, content);
  return file;
}

const query = (name) => `export const ${name} = groq\`*[_type == "album"]\`;`;
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function until(predicate) {
  const deadline = Date.now() + 20_000;
  while (!predicate()) {
    assert.ok(Date.now() < deadline, 'Timed out waiting for watcher/type generation');
    await pause(50);
  }
}

test('typeid keeps UUID v7 round trips and UUID bounds checks reject truncated output', () => {
  const { typeid, TypeID } = cliRequire('typeid-js');
  const uuid = typeidRequire('uuid');
  const ids = Array.from({ length: 1000 }, () => typeid('album'));
  assert.equal(new Set(ids.map(String)).size, ids.length);
  for (const id of ids) {
    assert.equal(uuid.version(id.toUUID()), 7);
    assert.equal(TypeID.fromUUID('album', id.toUUID()).toString(), id.toString());
  }
  for (const method of [uuid.v3, uuid.v5]) {
    assert.throws(() => method('test', uuid.v5.DNS, new Uint8Array(8), 4), RangeError);
  }
  assert.throws(() => uuid.v6({}, new Uint8Array(8), 4), RangeError);
});

test('framework detection reads safe YAML, TOML, JSON and rejects JavaScript tags', async (t) => {
  const directory = await fixture(t);
  const { readConfigFile } = require(join(frameworksDirectory, 'read-config-file.js'));
  const yaml = await put(directory, 'config.yaml', 'title: Estara\nmenu:\n  - album\n  - kampus\n');
  assert.deepEqual(await readConfigFile(yaml), { title: 'Estara', menu: ['album', 'kampus'] });
  const toml = await put(directory, 'config.toml', 'title = "Estara"\n');
  const json = await put(directory, 'config.json', '{"title":"Estara"}');
  assert.equal((await readConfigFile(toml)).title, 'Estara');
  assert.deepEqual(await readConfigFile([join(directory, 'missing.yaml'), json]), {
    title: 'Estara',
  });
  assert.equal(await readConfigFile(join(directory, 'missing.yaml')), null);
  await writeFile(yaml, 'unsafe: !!js/function "function () { return 1; }"');
  await assert.rejects(readConfigFile(yaml), /unknown tag/);
});

test('Next ESLint root resolution preserves exact and brace-glob directory selection', async (t) => {
  const directory = await fixture(t);
  await put(directory, 'apps/web/src/index.ts');
  await put(directory, 'apps/admin/src/index.ts');
  await put(directory, 'apps/ignored/src/index.ts');
  const { getRootDirs } = require(join(nextPluginDirectory, 'utils/get-root-dirs.js'));
  const roots = (rootDir) =>
    getRootDirs({ cwd: directory, settings: { next: { rootDir } } })
      .map((path) => basename(path.replace(/[/\\]+$/, '')))
      .sort();
  assert.deepEqual(roots(join(directory, 'apps/web')), ['web']);
  assert.deepEqual(roots(join(directory, 'apps/{web,admin}')), ['admin', 'web']);
  assert.deepEqual(roots([join(directory, 'apps/web'), join(directory, 'apps/admin')]), [
    'admin',
    'web',
  ]);
});

test('codegen query discovery supports braces, negation, directories and node_modules exclusion', async (t) => {
  const directory = await fixture(t);
  await put(directory, 'src/one.ts', query('one'));
  await put(directory, 'src/nested/two.tsx', query('two'));
  await put(directory, 'src/skip/ignored.ts', query('ignored'));
  await put(directory, 'src/node_modules/dependency.ts', query('dependency'));
  await put(directory, 'src/plain.txt', 'not a query');
  const result = codegen.findQueriesInPath({
    path: [join(directory, 'src/**/*.{ts,tsx}'), `!${join(directory, 'src/skip/**')}`],
  });
  const names = [];
  for await (const file of result.queries) {
    assert.equal(file.errors.length, 0);
    names.push(...file.queries.map((item) => item.variable.id.name));
  }
  assert.deepEqual(names.sort(), ['one', 'two']);
  const directoryResult = codegen.findQueriesInPath({ path: join(directory, 'src/nested') });
  assert.equal(directoryResult.files.length, 1);
});

test(
  'codegen watch regenerates for new and changed matching files, excludes ignored files',
  { timeout: 45_000 },
  async (t) => {
    const directory = await fixture(t);
    await put(directory, 'src/one.ts', query('one'));
    const generated = join(directory, 'generated/types.ts');
    const runner = codegen.runTypegenWatcher({
      workDir: directory,
      config: {
        path: [join(directory, 'src/**/*.{ts,tsx}'), `!${join(directory, 'src/skip/**')}`],
        generates: generated,
      },
      extractedSchema: [],
    });
    // Cleanup before fixture removal, including on assertion failure.
    try {
      await once(runner.watcher, 'ready');
      await until(() => runner.getStats().generationSuccessfulCount >= 1);
      assert.match(await readFile(generated, 'utf8'), /OneResult/);
      await put(directory, 'src/new/deep/two.tsx', query('two'));
      await until(() => runner.getStats().generationSuccessfulCount >= 2);
      assert.match(await readFile(generated, 'utf8'), /TwoResult/);
      await put(directory, 'src/one.ts', query('updated'));
      await until(() => runner.getStats().generationSuccessfulCount >= 3);
      assert.match(await readFile(generated, 'utf8'), /UpdatedResult/);
      const count = runner.getStats().generationSuccessfulCount;
      await put(directory, 'src/skip/ignored.ts', query('ignored'));
      await put(directory, 'src/node_modules/dependency.ts', query('dependency'));
      await put(directory, 'src/notes.txt', 'ignore');
      await pause(1600);
      assert.equal(runner.getStats().generationSuccessfulCount, count);
      assert.equal(runner.getStats().generationFailedCount, 0);
    } finally {
      await runner.stop();
    }
  },
);
