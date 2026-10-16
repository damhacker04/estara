import assert from 'node:assert/strict';
import test from 'node:test';
import { waitForAlbumImages } from '../../src/modules/home/components/album/image-readiness';

test('album preparation waits for every entrance image to decode, including cached images', async () => {
  let finish!: () => void;
  let ready = false;
  const pending = new Promise<void>((resolve) => {
    finish = resolve;
  });
  const controller = new AbortController();
  const preparation = waitForAlbumImages(
    [
      { naturalWidth: 1200, decode: () => Promise.resolve() },
      { naturalWidth: 1200, decode: () => pending },
    ],
    controller.signal,
  ).then(() => {
    ready = true;
  });
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(ready, false);
  finish();
  await preparation;
  assert.equal(ready, true);
});

test('broken images cannot reveal an album with blank photos', async () => {
  const signal = new AbortController().signal;
  await assert.rejects(
    waitForAlbumImages([{ naturalWidth: 0, decode: () => Promise.resolve() }], signal),
  );
  await assert.rejects(
    waitForAlbumImages(
      [{ naturalWidth: 1200, decode: () => Promise.reject(new Error('network error')) }],
      signal,
    ),
  );
});

test('cancelled or timed-out preparation cannot complete later', async () => {
  const controller = new AbortController();
  let finish!: () => void;
  const image = {
    naturalWidth: 1200,
    decode: () =>
      new Promise<void>((resolve) => {
        finish = resolve;
      }),
  };
  const preparation = waitForAlbumImages([image], controller.signal);
  controller.abort();
  await assert.rejects(preparation, { name: 'AbortError' });
  finish();
  await assert.rejects(waitForAlbumImages([image], new AbortController().signal, 5), /timed out/);
  finish();
  await assert.rejects(waitForAlbumImages([image], controller.signal), { name: 'AbortError' });
});

test('an empty album can show its existing empty-state message without waiting', async () => {
  await waitForAlbumImages([], new AbortController().signal);
});
