'use client';

import { useCallback, useEffect, useMemo } from 'react';
import type { AlbumCard, AlbumDetail } from '../types';
import { createAlbumResource } from '../components/album/album-resource';
import { albumImageSizes } from '../components/album/album-image-props';
import { waitForAlbumImages } from '../components/album/image-readiness';
import { getContentImageProps } from '../components/ContentImage';

async function prepareImages(album: AlbumDetail, signal: AbortSignal) {
  // Limit background downloads; all photos participate in the existing stack animation.
  for (let offset = 0; offset < album.photos.length; offset += 4) {
    signal.throwIfAborted();
    const batch = album.photos.slice(offset, offset + 4).map((photo) => {
      const props = getContentImageProps({
        src: photo.src,
        alt: '',
        fill: true,
        sizes: albumImageSizes,
        loading: 'eager',
      });
      const image = new Image();
      image.fetchPriority = 'low';
      image.decoding = 'async';
      // Assign sizes/srcset before src to avoid downloading the fallback size first.
      if (props.sizes) image.sizes = props.sizes;
      if (props.srcSet) image.srcset = props.srcSet;
      image.src = props.src;
      return image;
    });
    await waitForAlbumImages(batch, signal);
  }
  // Leave retention to the browser cache rather than pinning every full album in memory.
}

export function useAlbumPreload(cards: AlbumCard[], preview: boolean) {
  const resource = useMemo(
    () =>
      createAlbumResource({
        maxAge: preview ? 3000 : 60_000,
        prepare: prepareImages,
        load: async (id, signal) => {
          const response = await fetch(
            `/api/content/albums/${encodeURIComponent(id)}${preview ? '?preview=1' : ''}`,
            { cache: 'no-store', signal: AbortSignal.any([signal, AbortSignal.timeout(15_000)]) },
          );
          if (!response.ok)
            throw new Error(
              response.status === 404
                ? 'Album ini belum tersedia.'
                : 'Album belum dapat dimuat. Silakan coba lagi.',
            );
          return response.json() as Promise<AlbumDetail>;
        },
      }),
    [preview],
  );
  useEffect(() => () => resource.clear(), [resource]);

  const warm = useCallback(
    (id: string) =>
      resource.warm(id, `${window.innerWidth}:${window.devicePixelRatio}`).catch(() => {
        // Speculative failures remain retryable; opening the album reports actual errors.
      }),
    [resource],
  );
  const ids = [...new Set(cards.map((card) => card.id))].join('|');
  useEffect(() => {
    let cancelled = false;
    let running = false;
    let rerun = false;
    async function prepareGallery() {
      if (running) {
        rerun = true;
        return;
      }
      running = true;
      do {
        rerun = false;
        for (const id of ids.split('|').filter(Boolean)) {
          if (cancelled || document.hidden) break;
          await warm(id);
        }
      } while (rerun && !cancelled && !document.hidden);
      running = false;
    }
    // Start during the intro, without blocking its images, animation or interaction.
    let timer = window.setTimeout(() => void prepareGallery(), 0);
    const resume = () => {
      window.clearTimeout(timer);
      if (!document.hidden) timer = window.setTimeout(() => void prepareGallery(), 200);
    };
    document.addEventListener('visibilitychange', resume);
    window.addEventListener('resize', resume);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', resume);
      window.removeEventListener('resize', resume);
    };
  }, [ids, warm]);

  return { resource, warm };
}
