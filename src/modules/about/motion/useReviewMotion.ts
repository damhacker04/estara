'use client';

import type { RefObject } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { prepareLineMasks, revealTextLines } from '@/shared/motion/textReveal';

gsap.registerPlugin(useGSAP, SplitText);

export function useReviewMotion(
  scope: RefObject<HTMLElement | null>,
  active: number,
  hasPrevious: boolean,
  onSettled: () => void,
) {
  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add('(prefers-reduced-motion: reduce)', onSettled);
      media.add('(prefers-reduced-motion: no-preference)', () => {
        const text = scope.current?.querySelector('[data-quote-copy]');
        if (!text) return;
        let completion: gsap.core.Tween | undefined;
        const split = SplitText.create(text, {
          type: 'lines',
          mask: 'lines',
          autoSplit: true,
          onSplit: (self) => {
            prepareLineMasks(self);
            // Wait for both the photo's CSS transition and every incoming text line.
            completion?.kill();
            completion = gsap.delayedCall(
              Math.max(
                1.1,
                (hasPrevious ? 0.2 : 0) + 0.85 + Math.max(0, self.lines.length - 1) * 0.08,
              ),
              onSettled,
            );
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
          completion?.kill();
          split.revert();
          previousSplit?.revert();
        };
      });
      return () => media.revert();
    },
    { scope, dependencies: [active, onSettled], revertOnUpdate: true },
  );
}
