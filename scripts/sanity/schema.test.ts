import assert from 'node:assert/strict';
import test from 'node:test';
import { createClient } from '@sanity/client';
import { validateDocument } from '@sanity/validation';
import { createSchema, type SanityDocument } from 'sanity';
import { schemaTypes } from '../../src/sanity/schemaTypes';

const schema = createSchema({ name: 'estara-test', types: schemaTypes });
const document = (type: string, fields: Record<string, unknown>): SanityDocument => ({
  _id: 'test-document',
  _type: type,
  _rev: 'test',
  _createdAt: '2026-10-16T00:00:00Z',
  _updatedAt: '2026-10-16T00:00:00Z',
  ...fields,
});

test('compiled schema preserves shared image checks when a field is required', async (t) => {
  const client = createClient({
    projectId: 'f8vgb7ax',
    dataset: 'staging',
    apiVersion: '2026-10-16',
    useCdn: false,
  });
  t.mock.method(client, 'withConfig', () => client);
  t.mock.method(client, 'getDocument', async () => ({ size: 5_000_001, mimeType: 'image/jpeg' }));
  // Any unexpected network fetch fails this test instead of touching Content Lake.
  t.mock.method(client, 'fetch', async () => {
    throw new Error('Unexpected request');
  });
  const photo = {
    _type: 'contentImage',
    asset: { _type: 'reference', _ref: 'image-a-100x100-jpg' },
  };
  for (const [type, field] of [
    ['album', 'coverImage'],
    ['testimonial', 'photo'],
  ]) {
    const result = await validateDocument({
      schema,
      client,
      document: document(type, { [field]: photo }),
      getDocumentExists: async () => true,
    });
    const errors = result.markers
      .filter((marker) => marker.path[0] === field)
      .map((marker) => marker.message);
    assert.ok(
      errors.includes('Isi deskripsi alternatif gambar.'),
      `${type} must keep the alt rule`,
    );
    assert.ok(errors.includes('Ukuran gambar maksimal 5 MB.'), `${type} must keep the size rule`);
  }
});

test('compiled footer CTA keeps custom URL validation despite being required', async (t) => {
  const client = createClient({
    projectId: 'f8vgb7ax',
    dataset: 'staging',
    apiVersion: '2026-10-16',
    useCdn: false,
  });
  t.mock.method(client, 'withConfig', () => client);
  t.mock.method(client, 'fetch', async () => {
    throw new Error('Unexpected request');
  });
  const result = await validateDocument({
    schema,
    client,
    document: document('siteSettings', {
      footer: {
        cta: { label: 'Hubungi', destination: 'custom', customUrl: 'javascript:alert(1)' },
      },
    }),
    getDocumentExists: async () => true,
  });
  assert.ok(
    result.markers.some(
      (marker) => marker.path.join('.') === 'footer.cta' && marker.message.includes('HTTPS'),
    ),
  );
});

test('compiled array bounds reject empty hero and oversized album without network', async () => {
  const emptyHero = await validateDocument({
    schema,
    document: document('homePage', { featuredAlbums: [] }),
    customValidation: false,
  });
  assert.ok(
    emptyHero.markers.some(
      (marker) => marker.path.join('.') === 'featuredAlbums' && marker.level === 'error',
    ),
  );
  const oversizedAlbum = await validateDocument({
    schema,
    document: document('album', {
      photos: Array.from({ length: 25 }, (_, index) => ({
        _type: 'contentImage',
        _key: String(index),
      })),
    }),
    customValidation: false,
  });
  assert.ok(
    oversizedAlbum.markers.some(
      (marker) => marker.path.join('.') === 'photos' && marker.level === 'error',
    ),
  );
});
