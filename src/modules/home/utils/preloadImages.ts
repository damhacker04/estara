/** Bound the opening's asset wait without cancelling images rendered by the page. */
export function preloadImages(sources: readonly string[], timeoutMs = 10_000) {
  const images: HTMLImageElement[] = [];
  let finish: () => void = () => {};
  const ready = new Promise<void>((resolve) => {
    let remaining = sources.length;
    let settled = false;
    const timeout = setTimeout(() => finish(), timeoutMs);
    finish = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      images.forEach((image) => {
        image.onload = null;
        image.onerror = null;
      });
      resolve();
    };
    if (!remaining) {
      finish();
      return;
    }
    sources.forEach((src) => {
      const image = new Image();
      images.push(image);
      const loaded = () => {
        image.onload = null;
        image.onerror = null;
        remaining -= 1;
        if (!remaining) finish();
      };
      image.onload = loaded;
      image.onerror = loaded;
      image.src = src;
    });
  });
  return { ready, cancel: () => finish() };
}
