'use client';

import { useEffect, useState } from 'react';
import type { HomeContent } from '../types';

export function useHomeContent(initial: HomeContent, preview: boolean, initialError = '') {
  const [content, setContent] = useState(initial);
  const [error, setError] = useState(initialError);
  useEffect(() => {
    if (!preview) return;
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout>;
    async function refresh() {
      try {
        if (!document.hidden) {
          const response = await fetch('/api/content/home?preview=1', {
            cache: 'no-store',
            signal: controller.signal,
          });
          if (!response.ok)
            throw new Error('Preview belum dapat diperbarui. Coba buka ulang dari Studio.');
          const next: HomeContent = await response.json();
          if (!controller.signal.aborted) {
            setContent((current) =>
              JSON.stringify(current) === JSON.stringify(next) ? current : next,
            );
            setError('');
          }
        }
      } catch {
        if (!controller.signal.aborted)
          setError('Preview belum dapat diperbarui. Coba buka ulang dari Studio.');
      } finally {
        if (!controller.signal.aborted) timer = setTimeout(refresh, 3000);
      }
    }
    void refresh();
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [preview]);
  return { content: preview ? content : initial, error };
}
