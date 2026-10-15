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
        const unlock = () => {
          document.documentElement.removeAttribute('data-hero-opening');
        };
        // A separate CSS lock survives cleanup of the intro or album's overflow lock.
        document.documentElement.setAttribute('data-hero-opening', '');
        const root = scope.current!;
        const letters = gsap.utils.toArray<HTMLElement>('[data-wordmark]', root);
        // Measure untransformed pieces in the hero's coordinate space, including on album return.
        gsap.set(letters, { x: 0, y: 0 });
        const rootRect = root.getBoundingClientRect();
        const rects = letters.map((letter) => letter.getBoundingClientRect());
        const gaps = rects.map((rect, index) => (index === 0 ? rect.height * 0.12 : 0));
        const total = rects.reduce((sum, rect, index) => sum + rect.width + gaps[index], 0);
        let left = (rootRect.width - total) / 2;
        const tl = gsap.timeline({
          defaults: { ease: 'power3.inOut' },
          onComplete: unlock,
        });
        letters.forEach((letter, index) => {
          const rect = rects[index];
          const offset = {
            x: left - (rect.left - rootRect.left),
            y: rootRect.height / 2 - (rect.top - rootRect.top) - rect.height / 2,
          };
          tl.fromTo(
            letter,
            { ...offset, opacity: entrance > 0 ? 1 : 0 },
            { ...offset, opacity: 1, duration: 0.45 },
            0,
          );
          tl.to(letter, { x: 0, y: 0, duration: 1.1 }, 0.65);
          left += rect.width + gaps[index];
        });
        tl.fromTo('[data-gallery-viewport]', { opacity: 0 }, { opacity: 1, duration: 0.7 }, 1.15)
          .from('[data-hero-detail]', { opacity: 0, duration: 0.6, stagger: 0.025 }, 1.2)
          .fromTo(
            root,
            { '--lens-intro': -1.1 },
            { '--lens-intro': 0, duration: 1.5, ease: 'power2.out' },
            1.1,
          );
        return unlock;
      });
      return () => match.revert();
    },
    { scope, dependencies: [started, entrance], revertOnUpdate: true },
  );
}
