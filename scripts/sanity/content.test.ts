import assert from 'node:assert/strict';
import test from 'node:test';
import { mapAlbum, mapHome, mapPhoto, validAlbumId } from '../../src/sanity/content/mappers';
import { validPreviewPath, sameOriginRequest } from '../../src/sanity/preview/security';
import { fallbackAlbum, fallbackHome } from '../../src/modules/home/content/fallback';

const image = {
  asset: { _ref: 'image-0123456789abcdef-1200x1800-jpg' },
  alt: 'Potret wisuda',
  crop: { left: 0.1, right: 0.1, top: 0, bottom: 0 },
  hotspot: { x: 0.3, y: 0.4 },
};

test('CMS image URLs keep crop and hotspot, bound sizes and reject arbitrary sources', () => {
  const photo = mapPhoto(image, 'photo', 960)!;
  const url = new URL(photo.src);
  assert.equal(url.hostname, 'cdn.sanity.io');
  assert.ok(url.pathname.startsWith('/images/f8vgb7ax/staging/'));
  assert.equal(url.searchParams.get('w'), '960');
  assert.equal(url.searchParams.get('rect'), '120,0,960,1800');
  assert.ok(photo.position?.endsWith('40%'));
  assert.equal(new URL(photo.zoomSrc!).searchParams.get('w'), '2400');
  assert.equal(mapPhoto({ asset: { url: 'https://evil.test/track.jpg' } }, 'bad', 960), null);
  assert.equal(mapPhoto({ ...image, crop: { left: 0.8, right: 0.8 } }, 'bad', 960), null);
});

test('home preserves editor ordering, ignores unresolved references, has bounded cards and empty state', () => {
  const card = (id: string) => ({ _id: id, title: id, coverImage: image });
  const home = mapHome({
    cards: [card('second'), null, card('first'), card('second'), { _id: 'broken' }],
  });
  assert.deepEqual(
    home.cards.map((c) => c.id),
    ['second', 'first'],
  );
  assert.equal(
    mapHome({ cards: Array.from({ length: 30 }, (_, i) => card(`album-${i}`)) }).cards.length,
    12,
  );
  assert.equal(mapHome({ cards: [] }).cards.length, 0);
  assert.ok(!('photos' in home.cards[0]));
});

test('album detail has bounded photos and only real filled session metadata', () => {
  const album = mapAlbum({
    _id: 'album-one',
    _rev: 'rev',
    title: 'One',
    photos: [
      { ...image, _key: 'two' },
      { ...image, _key: 'one' },
    ],
    info: { camera: 'Canon', location: '' },
  })!;
  assert.deepEqual(
    album.photos.map((p) => p.id),
    ['two', 'one'],
  );
  assert.deepEqual(album.info, [{ label: 'Camera', value: 'Canon' }]);
  assert.equal(mapAlbum(null), null);
  assert.equal(mapAlbum({ _id: 'drafts.secret' }), null);
  assert.equal(
    mapAlbum({
      _id: 'a',
      photos: Array.from({ length: 40 }, (_, i) => ({ ...image, _key: `p${i}` })),
    })!.photos.length,
    24,
  );
  assert.deepEqual(fallbackAlbum(fallbackHome.cards[0].id)?.info, []);
});

test('preview destinations and album IDs cannot redirect offsite or select arbitrary system documents', () => {
  for (const path of [
    '//evil.test',
    '/\\evil.test',
    'https://evil.test',
    '/studio',
    '/api/content/home',
    '/?album=drafts.secret',
    '/?preview=true',
    '/%2f%2fevil.test',
  ]) {
    assert.equal(validPreviewPath(path), false, path);
  }
  assert.equal(validPreviewPath('/'), true);
  assert.equal(validPreviewPath('/?album=album-portrait'), true);
  assert.equal(validPreviewPath('/?album=album-portrait&sanity-preview-perspective=drafts'), true);
  assert.equal(validPreviewPath('/?sanity-preview-perspective=published'), true);
  assert.equal(validPreviewPath('/?sanity-preview-perspective=arbitrary-release'), false);
  assert.equal(
    sameOriginRequest(
      new Request('http://localhost:3000/api/draft-mode/disable', {
        headers: { origin: 'http://127.0.0.1:3000', host: '127.0.0.1:3000' },
      }),
    ),
    true,
  );
  assert.equal(
    sameOriginRequest(
      new Request('http://localhost:3000/api/draft-mode/disable', {
        headers: {
          origin: 'https://evil.test',
          host: '127.0.0.1:3000',
          'x-forwarded-host': 'evil.test',
        },
      }),
    ),
    false,
  );
  for (const id of ['drafts.album', 'versions.x.album', '../test', 'x'.repeat(129)])
    assert.equal(validAlbumId(id), false);
  assert.equal(
    sameOriginRequest(
      new Request('http://127.0.0.1:3000/api/draft-mode/disable', {
        headers: { origin: 'https://evil.test' },
      }),
    ),
    false,
  );
  assert.equal(
    sameOriginRequest(
      new Request('http://127.0.0.1:3000/api/draft-mode/disable', {
        headers: { origin: 'http://127.0.0.1:3000' },
      }),
    ),
    true,
  );
});
