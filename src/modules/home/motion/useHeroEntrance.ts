'use client';

import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import type { RefObject } from 'react';
import { heroMotion } from './hero.motion-config';

gsap.registerPlugin(useGSAP);

export function useHeroEntrance(scope: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const match = gsap.matchMedia();
      match.add('(prefers-reduced-motion: no-preference)', () => {
        gsap
          .timeline({ defaults: { ease: 'power3.out' } })
          .from('[data-wordmark]', {
            opacity: 0,
            y: 24,
            stagger: 0.1,
            duration: heroMotion.entranceDuration,
          })
          .from(
            '[data-gallery-viewport]',
            { clipPath: 'inset(50% 0 50% 0)', opacity: 0.2, duration: 1.4 },
            0.2,
          )
          .from('[data-hero-detail]', { opacity: 0, duration: 0.8, stagger: 0.06 }, 0.6);
      });
      return () => match.revert();
    },
    { scope },
  );
}
