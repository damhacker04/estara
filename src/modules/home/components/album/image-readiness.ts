/** Wait for the actual responsive images used by the entrance, not another src variant. */
export async function waitForAlbumImages(
  images: Pick<HTMLImageElement, 'decode' | 'naturalWidth'>[],
  signal: AbortSignal,
  timeoutMs = 15_000,
) {
  signal.throwIfAborted();
  let timer: ReturnType<typeof setTimeout> | undefined;
  let abort: () => void = () => {};
  try {
    await Promise.race([
      Promise.all(
        images.map(async (image) => {
          await image.decode();
          if (!image.naturalWidth) throw new Error('Album image unavailable');
        }),
      ),
      new Promise<never>((_, reject) => {
        abort = () => reject(signal.reason);
        signal.addEventListener('abort', abort, { once: true });
        timer = setTimeout(() => reject(new Error('Album image preparation timed out')), timeoutMs);
      }),
    ]);
    signal.throwIfAborted();
  } finally {
    clearTimeout(timer);
    signal.removeEventListener('abort', abort);
  }
}
