'use client';

import { useRef, type RefObject } from 'react';
import { useRouter } from 'next/navigation';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';

export function usePageNavigation(scope: RefObject<HTMLElement | null>) {
  const router = useRouter();
  const pending = useRef(false);
  const { contextSafe } = useGSAP({ scope });
  return (href: string) => {
    if (pending.current) return;
    pending.current = true;
    router.prefetch(href);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      router.push(href);
      return;
    }
    contextSafe(() =>
      gsap.to(scope.current, {
        opacity: 0,
        y: -18,
        duration: 0.4,
        ease: 'power2.inOut',
        onComplete: () => router.push(href),
      }),
    )();
  };
}
