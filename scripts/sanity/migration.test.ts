import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { assetPaths, buildDocuments, migrationTarget } from './migration/content';
import { assertTarget, planChanges, verifyReferences, type StoredDocument } from './migration/plan';
import { validatePayload } from './migration/validate';

const assets = assetPaths.map((_, index) => ({
  _id: `image-${String(index).padStart(40, '0')}-100x100-jpg`,
  size: 1000,
  mimeType: 'image/jpeg',
}));
const ids = Object.fromEntries(assetPaths.map((path, index) => [path, assets[index]._id]));
const documents = buildDocuments(ids);
const stored = documents.map((doc) => ({ ...doc, _rev: 'original' })) as StoredDocument[];

test('migration is restricted to staging and is idempotent without overwriting editor changes', () => {
  assert.doesNotThrow(() => assertTarget(migrationTarget));
  assert.throws(() => assertTarget({ ...migrationTarget, dataset: 'production' }));
  assert.throws(() => assertTarget({ ...migrationTarget, projectId: 'yzaa35ug' }));
  assert.equal(planChanges(documents, []).length, 18);
  assert.deepEqual(planChanges(documents, stored), []);
  const changed = structuredClone(stored);
  changed.find((doc) => doc._type === 'testimonial')!.quote = 'Edited by the user';
  assert.throws(() => planChanges(documents, changed), /refusing to overwrite/);
  assert.equal(changed.find((doc) => doc._type === 'testimonial')!.quote, 'Edited by the user');
  assert.throws(
    () =>
      planChanges(documents, [
        ...stored,
        { _id: 'homePage', _type: 'homePage', _rev: 'published' },
      ]),
    /Published document/,
  );
});

test('existing partial Studio drafts are filled with revision guards and leave other fields intact', () => {
  const about = documents.find((doc) => doc._type === 'aboutPage')!;
  const existing: StoredDocument = {
    _id: about._id,
    _type: about._type,
    _rev: 'editor-revision',
    closing: {
      _type: 'aboutClosing',
      enabled: true,
      cta: { _type: 'cta', destination: 'instagram' },
    },
    customNote: 'Do not remove',
  };
  const plan = planChanges([about], [existing]);
  assert.equal(plan.length, 1);
  assert.equal(plan[0].kind, 'patch');
  if (plan[0].kind !== 'patch') throw new Error('Expected patch');
  assert.equal(plan[0].revision, 'editor-revision');
  assert.equal(plan[0].set['closing.cta.label'], 'Ceritakan harimu');
  assert.equal('closing' in plan[0].set, false);
  assert.equal('customNote' in plan[0].set, false);
});

test('draft graph is complete, sample flags and illustration credits survive, album photos are unique', () => {
  verifyReferences(documents, new Set(assets.map((asset) => asset._id)));
  const reviews = documents.filter((doc) => doc._type === 'testimonial');
  assert.equal(reviews.length, 3);
  assert.ok(reviews.every((doc) => doc.isSample === true));
  for (const album of documents.filter((doc) => doc._type === 'album')) {
    const photos = album.photos as {
      asset: { _ref: string };
      credit: string;
      sourceUrl: string;
      caption: string;
    }[];
    assert.equal(photos.length, 5);
    assert.equal(new Set(photos.map((p) => p.asset._ref)).size, 5);
    assert.ok(
      photos.every(
        (p) =>
          p.credit &&
          p.sourceUrl.startsWith('https://unsplash.com/') &&
          p.caption.includes('bukan karya Estara'),
      ),
    );
    assert.equal('info' in album, false);
  }
  const broken = structuredClone(documents);
  broken.find((doc) => doc._type === 'homePage')!.featuredAlbums = [
    { _key: 'missing', _type: 'reference', _ref: 'missing' },
  ];
  assert.throws(
    () => verifyReferences(broken, new Set(assets.map((asset) => asset._id))),
    /Invalid draft reference/,
  );
});

test('migration payload passes the actual compiled schemas, with only original SEO length warnings', async () => {
  const warnings = await validatePayload(documents, assets);
  assert.deepEqual(warnings.map((warning) => warning.path).sort(), [
    'seo.description',
    'seo.title',
  ]);
  const invalid = structuredClone(documents);
  invalid.find((doc) => doc._type === 'testimonial')!.quote = 'x'.repeat(451);
  await assert.rejects(validatePayload(invalid, assets), /Schema validation failed/);
  // Headless validation can downgrade object errors to warnings; migration must
  // still reject an oversized image instead of treating warnings as success.
  await assert.rejects(
    validatePayload(
      documents,
      assets.map((asset) => ({ ...asset, size: 5_000_001 })),
    ),
    /Ukuran gambar maksimal 5 MB/,
  );
});

test('editorial paragraphs are copied from the current website without rewriting', async () => {
  const source = (await readFile('src/modules/about/components/About.tsx', 'utf8')).replace(
    /\s+/g,
    ' ',
  );
  const about = documents.find((doc) => doc._type === 'aboutPage')!;
  const paragraphs = ['manifesto', 'moments', 'closing'].map(
    (field) => (about[field] as { body: string }).body,
  );
  paragraphs.push(...(about.storySections as { body: string }[]).map((section) => section.body));
  for (const paragraph of paragraphs)
    assert.ok(source.includes(paragraph), `Copy differs: ${paragraph.slice(0, 45)}`);
});
