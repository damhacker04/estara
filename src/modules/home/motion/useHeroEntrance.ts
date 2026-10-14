'use client';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import type { RefObject } from 'react';

gsap.registerPlugin(useGSAP);
export function useHeroEntrance(
  scope: RefObject<HTMLElement | null>,
  started: boolean,
  entrance: number,
) {
  useGSAP(
    () => {
      if (!started) return;
      const match = gsap.matchMedia();
      match.add('(prefers-reduced-motion: no-preference)', () => {
        const root = scope.current!;
        const letters = gsap.utils.toArray<HTMLElement>('[data-wordmark]', root);
        const total = letters.reduce(
          (sum, letter) => sum + letter.getBoundingClientRect().width,
          0,
        );
        let left = (root.clientWidth - total) / 2;
        const tl = gsap.timeline({ defaults: { ease: 'power3.inOut' } });
        letters.forEach((letter) => {
          const rect = letter.getBoundingClientRect();
          const offset = {
            x: left - rect.left,
            y: root.clientHeight / 2 - rect.top - rect.height / 2,
          };
          tl.fromTo(
            letter,
            { ...offset, opacity: entrance > 0 ? 1 : 0 },
            { ...offset, opacity: 1, duration: 0.45 },
            0,
          );
          tl.to(letter, { x: 0, y: 0, duration: 1.1 }, 0.65);
          left += rect.width;
        });
        tl.fromTo('[data-gallery-viewport]', { opacity: 0 }, { opacity: 1, duration: 0.7 }, 1.15)
          .from('[data-hero-detail]', { opacity: 0, duration: 0.6, stagger: 0.025 }, 1.2)
          .fromTo(
            root,
            { '--lens-intro': -1.1 },
            { '--lens-intro': 0, duration: 1.5, ease: 'power2.out' },
            1.1,
          );
      });
      return () => match.revert();
    },
    { scope, dependencies: [started, entrance], revertOnUpdate: true },
  );
}
