import assert from 'node:assert/strict';
import test from 'node:test';
import { createClient } from '@sanity/client';
import type { ValidationContext } from 'sanity';
import {
  nonBlank,
  textItems,
  uniqueImages,
  uniqueReferences,
  validateAbout,
  validateCta,
} from '../../src/sanity/validation/content';
import {
  assetSize,
  campusLogos,
  imageContent,
  imageLimits,
} from '../../src/sanity/validation/images';

// A real client supplies the SDK shape. Every network method used here is mocked.
const client = createClient({
  projectId: 'f8vgb7ax',
  dataset: 'staging',
  apiVersion: '2026-10-16',
  useCdn: false,
});
const context = (
  block?: string,
  enabled = true,
): Pick<ValidationContext, 'document' | 'path' | 'getClient'> => ({
  getClient: () => client,
  path: block ? [block, 'items'] : [],
  document: {
    _id: 'aboutPage',
    _type: 'aboutPage',
    _rev: 'test',
    _createdAt: '',
    _updatedAt: '',
    ...(block ? { [block]: { enabled } } : {}),
  },
});
const image = { asset: { _ref: 'image-example-100x100-jpg' }, alt: 'Potret wisuda' };

test('About requires active content and permits disabled unfinished sections', () => {
  const result = validateAbout({});
  assert.notEqual(result, true);
  if (result !== true)
    assert.ok(result.paths.some((path) => path.join('.') === 'moments.backgroundSecond'));
  const minimal = {
    intro: { prefix: 'Crafted With', rotatingWords: [{ _key: 'love', text: 'Love' }] },
    ribbon: { enabled: false },
    manifesto: { enabled: false },
    storyBanner: { enabled: false },
    moments: { enabled: false },
    closing: { enabled: false },
    campuses: { enabled: true, items: [] },
  };
  assert.equal(validateAbout(minimal), true);
  assert.notEqual(
    validateAbout({ ...minimal, campuses: { items: [{ _ref: 'campus-one' }] } }),
    true,
  );
  assert.notEqual(validateAbout({ ...minimal, ribbon: { enabled: true, images: [] } }), true);
});

test('text items enforce contextual limits, whitespace, and disabled completeness', () => {
  const validate = textItems(16);
  assert.equal(validate([{ text: 'a'.repeat(16) }], context('intro')), true);
  assert.notEqual(validate([{ text: 'a'.repeat(17) }], context('intro')), true);
  assert.notEqual(validate([{ text: '   ' }], context('intro')), true);
  assert.equal(validate([{ text: '' }], context('closing', false)), true);
  assert.notEqual(nonBlank('  '), true);
});

test('references and ribbon assets cannot repeat under different array keys', () => {
  assert.notEqual(
    uniqueReferences([
      { _key: 'a', _ref: 'one' },
      { _key: 'b', _ref: 'one' },
    ]),
    true,
  );
  assert.equal(uniqueReferences([{ _ref: 'one' }, { _ref: 'two' }]), true);
  assert.notEqual(
    uniqueImages([
      { ...image, _key: 'a' },
      { ...image, _key: 'b' },
    ]),
    true,
  );
});

test('CTA rejects unsafe custom URLs but ignores stale custom URL for central contact', () => {
  for (const customUrl of [
    'javascript:alert(1)',
    'http://example.com',
    '//example.com',
    'https://user:pass@example.com',
    'invalid',
  ]) {
    assert.notEqual(
      validateCta({ label: 'Hubungi', destination: 'custom', customUrl }, context()),
      true,
    );
  }
  assert.equal(
    validateCta(
      { label: 'Hubungi', destination: 'custom', customUrl: 'https://example.com/contact' },
      context(),
    ),
    true,
  );
  assert.equal(
    validateCta({ label: 'Hubungi', destination: 'instagram', customUrl: 'invalid' }, context()),
    true,
  );
  assert.notEqual(validateCta({ label: '  ', destination: 'whatsapp' }, context()), true);
  assert.equal(validateCta({}, context('closing', false)), true);
});

test('informative images need assets and alt; logos can use campus names', () => {
  assert.equal(imageContent(true)(image, context()), true);
  assert.notEqual(imageContent(true)({ asset: image.asset }, context()), true);
  assert.equal(imageContent(false)({ asset: image.asset }, context()), true);
  assert.notEqual(imageContent(true)({ alt: 'Foto' }, context()), true);
  assert.equal(imageContent(true)({}, context('ribbon', false)), true);
});

test('asset metadata enforces size and format, and fails closed on unavailable metadata', async (t) => {
  const metadata = { size: imageLimits.maximum, mimeType: 'image/jpeg' };
  t.mock.method(client, 'getDocument', async () => metadata);
  const validate = assetSize(imageLimits.maximum);
  assert.equal(await validate(image, context()), true);
  metadata.size++;
  assert.notEqual(await validate(image, context()), true);
  metadata.size = 100;
  metadata.mimeType = 'image/svg+xml';
  assert.notEqual(await validate(image, context()), true);
  t.mock.method(client, 'getDocument', async () => {
    throw new Error('Offline');
  });
  assert.notEqual(await validate(image, context()), true);
  assert.equal(await validate(image, context('ribbon', false)), true);
});

test('selected campuses require a logo and report lookup failure', async (t) => {
  t.mock.method(client, 'fetch', async () => ['Kampus Uji']);
  assert.match(
    String(await campusLogos([{ _ref: 'campus-one' }], context('campuses'))),
    /Kampus Uji/,
  );
  assert.equal(await campusLogos([], context('campuses')), true);
  assert.equal(await campusLogos([{ _ref: 'campus-one' }], context('campuses', false)), true);
  t.mock.method(client, 'fetch', async () => {
    throw new Error('Offline');
  });
  assert.notEqual(await campusLogos([{ _ref: 'campus-one' }], context('campuses')), true);
});
