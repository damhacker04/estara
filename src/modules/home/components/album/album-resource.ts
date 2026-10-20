import type { AlbumDetail } from '../../types';

type Dependencies = {
  load: (id: string, signal: AbortSignal) => Promise<AlbumDetail>;
  prepare: (album: AlbumDetail, signal: AbortSignal) => Promise<unknown>;
  maxAge: number;
  now?: () => number;
};

/** One resource per Hero/perspective. Draft data never enters a shared global cache. */
export function createAlbumResource({ load, prepare, maxAge, now = Date.now }: Dependencies) {
  const albums = new Map<string, { value: AlbumDetail; time: number }>();
  const requests = new Map<string, Promise<AlbumDetail>>();
  const images = new Map<string, { key: string; ready: Promise<unknown> }>();
  let controller = new AbortController();

  function get(id: string, fresh = false): Promise<AlbumDetail> {
    const pending = requests.get(id);
    if (pending) return pending;
    const cached = albums.get(id);
    if (!fresh && cached && now() - cached.time < maxAge) return Promise.resolve(cached.value);
    const signal = controller.signal;
    const request = load(id, signal).then((value) => {
      signal.throwIfAborted();
      albums.set(id, { value, time: now() });
      return value;
    });
    requests.set(id, request);
    void request
      .finally(() => {
        if (requests.get(id) === request) requests.delete(id);
      })
      .catch(() => {});
    return request;
  }

  async function warm(id: string, viewport: string) {
    const signal = controller.signal;
    const album = await get(id);
    signal.throwIfAborted();
    const key = `${viewport}:${album.photos.map((photo) => photo.src).join('|')}`;
    const cached = images.get(id);
    if (cached?.key === key) return cached.ready;
    const ready = prepare(album, signal);
    images.set(id, { key, ready });
    void ready.catch(() => {
      if (images.get(id)?.ready === ready) images.delete(id);
    });
    return ready;
  }

  function clear() {
    controller.abort();
    controller = new AbortController();
    albums.clear();
    requests.clear();
    images.clear();
  }

  return { get, warm, clear };
}

export type AlbumResource = ReturnType<typeof createAlbumResource>;
