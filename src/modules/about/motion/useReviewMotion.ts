'use client';

import type { RefObject } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { prepareLineMasks, revealTextLines } from '@/shared/motion/textReveal';

gsap.registerPlugin(useGSAP, SplitText);

export function useReviewMotion(
  scope: RefObject<HTMLElement | null>,
  active: string,
  hasPrevious: boolean,
  enabled = true,
) {
  useGSAP(
    () => {
      if (!enabled) return;
      const media = gsap.matchMedia();
      media.add('(prefers-reduced-motion: no-preference)', () => {
        const text = scope.current?.querySelector('[data-quote-copy]');
        if (!text) return;
        const split = SplitText.create(text, {
          type: 'lines',
          mask: 'lines',
          autoSplit: true,
          onSplit: (self) => {
            prepareLineMasks(self);
            return revealTextLines(self, {
              duration: 0.85,
              stagger: 0.08,
              delay: !hasPrevious ? 0 : 0.2,
            });
          },
        });
        const outgoing = scope.current?.querySelector('[data-quote-outgoing]');
        const previousSplit = outgoing
          ? SplitText.create(outgoing, {
              type: 'lines',
              mask: 'lines',
              onSplit: (self) =>
                gsap.to(self.lines, {
                  yPercent: -110,
                  duration: 0.45,
                  stagger: 0.04,
                  ease: 'power3.in',
                }),
            })
          : null;
        return () => {
          split.revert();
          previousSplit?.revert();
        };
      });
      return () => media.revert();
    },
    { scope, dependencies: [active, enabled], revertOnUpdate: true },
  );
}
