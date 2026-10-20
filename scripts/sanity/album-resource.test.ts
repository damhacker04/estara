import assert from 'node:assert/strict';
import test from 'node:test';
import { createAlbumResource } from '../../src/modules/home/components/album/album-resource';
import type { AlbumDetail } from '../../src/modules/home/types';

const album: AlbumDetail = {
  id: 'album-portrait',
  title: 'Album',
  description: '',
  info: [],
  revision: 'v1',
  source: 'sanity',
  photos: [{ id: 'photo', src: '/photo.webp', alt: '' }],
};

test('background preparation and an early click share one request; reopening uses prepared data', async () => {
  let calls = 0;
  let prepared = 0;
  let finish!: (value: AlbumDetail) => void;
  const resource = createAlbumResource({
    maxAge: 60_000,
    load: () => {
      calls++;
      return new Promise((resolve) => {
        finish = resolve;
      });
    },
    prepare: async () => {
      prepared++;
    },
  });
  const background = resource.warm(album.id, 'mobile');
  const click = resource.get(album.id);
  finish(album);
  await background;
  assert.equal(await click, album);
  await resource.warm(album.id, 'mobile');
  assert.equal(await resource.get(album.id), album);
  assert.equal(calls, 1);
  assert.equal(prepared, 1);
  resource.clear();
});

test('expiry and preview polling fetch fresh content; changed images and viewports are prepared again', async () => {
  let time = 0;
  let calls = 0;
  let prepared = 0;
  const resource = createAlbumResource({
    maxAge: 3000,
    now: () => time,
    load: async () => ({
      ...album,
      revision: `v${++calls}`,
      photos: [{ ...album.photos[0], src: `/photo-${calls}.webp` }],
    }),
    prepare: async () => {
      prepared++;
    },
  });
  await resource.warm(album.id, 'mobile');
  time = 3001;
  assert.equal((await resource.get(album.id)).revision, 'v2');
  await resource.warm(album.id, 'mobile');
  await resource.warm(album.id, 'desktop');
  assert.equal(prepared, 3);
  assert.equal((await resource.get(album.id, true)).revision, 'v3');
  resource.clear();
});

test('failed speculative data and image requests can be retried', async () => {
  let calls = 0;
  let prepares = 0;
  const resource = createAlbumResource({
    maxAge: 60_000,
    load: async () => {
      if (++calls === 1) throw new Error('offline');
      return album;
    },
    prepare: async () => {
      if (++prepares === 1) throw new Error('image failed');
    },
  });
  await assert.rejects(resource.warm(album.id, 'mobile'), /offline/);
  await assert.rejects(resource.warm(album.id, 'mobile'), /image failed/);
  await resource.warm(album.id, 'mobile');
  assert.equal(calls, 2);
  assert.equal(prepares, 2);
  resource.clear();
});

test('draft and public resources remain isolated; clearing rejects late results and permits remount', async () => {
  let finish!: (value: AlbumDetail) => void;
  let signal!: AbortSignal;
  const draft = createAlbumResource({
    maxAge: 3000,
    load: async (_id, currentSignal) => {
      signal = currentSignal;
      return new Promise((resolve) => {
        finish = resolve;
      });
    },
    prepare: async () => {},
  });
  const publicResource = createAlbumResource({
    maxAge: 60_000,
    load: async () => album,
    prepare: async () => {},
  });
  const pending = draft.get(album.id);
  draft.clear();
  assert.equal(signal.aborted, true);
  finish({ ...album, title: 'Unpublished draft' });
  await assert.rejects(pending, { name: 'AbortError' });
  assert.equal((await publicResource.get(album.id)).title, 'Album');
  const remount = draft.get(album.id);
  finish({ ...album, title: 'Fresh draft' });
  assert.equal((await remount).title, 'Fresh draft');
  draft.clear();
  publicResource.clear();
});
