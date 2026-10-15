import gsap from 'gsap';
import type { SplitText } from 'gsap/SplitText';

/** Leave room for font ascenders and descenders without changing line spacing. */
export function prepareLineMasks(split: Pick<SplitText, 'masks'>) {
  gsap.set(split.masks, {
    paddingBottom: '0.22em',
    marginBottom: '-0.22em',
    paddingTop: '0.08em',
    marginTop: '-0.08em',
  });
}

/** Shared entrance; callers retain their timing, scroll trigger and GSAP lifecycle. */
export function revealTextLines(
  split: Pick<SplitText, 'lines' | 'masks'>,
  options: gsap.TweenVars,
) {
  return gsap.from(split.lines, {
    yPercent: 140,
    ease: 'power3.out',
    onComplete: () => {
      gsap.set(split.masks, { overflow: 'visible' });
    },
    ...options,
  });
}
