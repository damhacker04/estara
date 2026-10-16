'use client';

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import type { SiteContent } from '../types';

const SiteContext = createContext<{ content: SiteContent; error: string } | null>(null);

export function SiteContentProvider({
  initial,
  preview,
  initialError = '',
  children,
}: {
  initial: SiteContent;
  preview: boolean;
  initialError?: string;
  children: ReactNode;
}) {
  const [content, setContent] = useState(initial);
  const [error, setError] = useState(initialError);
  const metadata = useRef(JSON.stringify([initial.settings.name, initial.settings.seo]));
  const router = useRouter();
  useEffect(() => {
    if (!preview) return;
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout>;
    async function refresh() {
      try {
        if (document.hidden) return;
        const response = await fetch('/api/content/site', {
          cache: 'no-store',
          signal: controller.signal,
        });
        if (!response.ok) throw new Error('Preview unavailable');
        const next: SiteContent = await response.json();
        if (controller.signal.aborted) return;
        setContent((current) =>
          JSON.stringify(current) === JSON.stringify(next) ? current : next,
        );
        setError('');
        const nextMetadata = JSON.stringify([next.settings.name, next.settings.seo]);
        if (metadata.current !== nextMetadata) {
          metadata.current = nextMetadata;
          router.refresh();
        }
      } catch {
        if (!controller.signal.aborted)
          setError(
            'Preview About dan pengaturan belum dapat diperbarui. Coba buka ulang dari Studio.',
          );
      } finally {
        if (!controller.signal.aborted) timer = setTimeout(refresh, 3000);
      }
    }
    void refresh();
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [preview, router]);
  return (
    <SiteContext.Provider value={{ content: preview ? content : initial, error }}>
      {children}
    </SiteContext.Provider>
  );
}

export function useSiteContent() {
  const value = useContext(SiteContext);
  if (!value) throw new Error('SiteContentProvider is required.');
  return value;
}
