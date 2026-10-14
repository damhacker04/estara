'use client';

import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import type { RefObject } from 'react';

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

export function useAboutMotion(scope: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const root = scope.current!;
      const media = gsap.matchMedia();
      media.add(
        {
          desktop: '(min-width: 601px)',
          mobile: '(max-width: 600px)',
          motion: '(prefers-reduced-motion: no-preference)',
        },
        (context) => {
          if (!context.conditions?.motion) return;
          const mobile = context.conditions.mobile;
          const splits: SplitText[] = [];
          gsap
            .timeline({ defaults: { ease: 'power3.out' } })
            .from('[data-about-header]', { opacity: 0, duration: 0.6 }, 0)
            .from('[data-title-line]', { yPercent: 115, duration: 1.25, stagger: 0.14 }, 0.15);
          const words = gsap.utils.toArray<HTMLElement>('[data-changing-word]', root);
          gsap.set(words.slice(1), { autoAlpha: 0 });
          const rotation = gsap.timeline({ repeat: -1, delay: 1.5 });
          rotation
            .set(words, { autoAlpha: 0 }, 0)
            .set(words[0], { autoAlpha: 1 }, 0)
            .set('[data-changing-word] span', { yPercent: 0, rotateX: 0 }, 0);
          words.forEach((word, index) => {
            const next = words[(index + 1) % words.length];
            rotation
              .to(
                word.querySelectorAll('span'),
                {
                  yPercent: -110,
                  rotateX: 25,
                  duration: 0.65,
                  stagger: 0.025,
                  ease: 'power3.inOut',
                },
                '+=3.2',
              )
              .set(word, { autoAlpha: 0 })
              .set(next, { autoAlpha: 1 })
              .fromTo(
                next.querySelectorAll('span'),
                { yPercent: 110, rotateX: -25 },
                {
                  yPercent: 0,
                  rotateX: 0,
                  duration: 0.85,
                  stagger: 0.025,
                  ease: 'power3.out',
                  immediateRender: false,
                },
              );
          });
          let inView = true;
          const visible = () => {
            if (inView && !document.hidden) rotation.resume();
            else rotation.pause();
          };
          const observer = new IntersectionObserver(([entry]) => {
            inView = entry.isIntersecting;
            visible();
          });
          observer.observe(root.querySelector('[data-about-title]')!);
          document.addEventListener('visibilitychange', visible);

          gsap.utils
            .toArray<HTMLElement>('[data-text-reveal],h2[data-reveal]', root)
            .forEach((element) => {
              let seen = false;
              const split = SplitText.create(element, {
                type: 'lines',
                mask: 'lines',
                autoSplit: true,
                onSplit: (self) => {
                  if (seen) return;
                  return gsap.from(self.lines, {
                    yPercent: 110,
                    duration: 1,
                    stagger: 0.09,
                    ease: 'power3.out',
                    scrollTrigger: {
                      trigger: element,
                      start: 'top 88%',
                      once: true,
                      onEnter: () => {
                        seen = true;
                      },
                    },
                  });
                },
              });
              splits.push(split);
            });
          gsap.utils.toArray<HTMLElement>('ul[data-reveal]', root).forEach((element) =>
            gsap.from(element, {
              opacity: 0,
              y: 25,
              duration: 1,
              scrollTrigger: { trigger: element, start: 'top 90%', once: true },
            }),
          );
          gsap.utils.toArray<HTMLElement>('[data-collage]', root).forEach((collage) => {
            const cards = gsap.utils.toArray<HTMLElement>('[data-collage-card]', collage);
            cards.forEach((card) => {
              const speed = Number(card.dataset.speed);
              gsap.fromTo(
                card,
                { yPercent: speed },
                {
                  yPercent: -speed,
                  ease: 'none',
                  scrollTrigger: {
                    trigger: collage,
                    start: 'top bottom',
                    end: 'bottom top',
                    scrub: 0.7,
                  },
                },
              );
            });
          });
          gsap.utils.toArray<HTMLElement>('[data-photo-drift]', root).forEach((photo) =>
            gsap.fromTo(
              photo,
              { yPercent: -3 },
              {
                yPercent: 3,
                ease: 'none',
                scrollTrigger: {
                  trigger: photo.parentElement,
                  start: 'top bottom',
                  end: 'bottom top',
                  scrub: 0.6,
                },
              },
            ),
          );
          gsap.fromTo(
            '[data-banner-photo]',
            { yPercent: -8 },
            {
              yPercent: 8,
              ease: 'none',
              scrollTrigger: {
                trigger: '[data-banner-title]',
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.8,
              },
            },
          );
          const cross = root.querySelector('[data-cross-section]');
          gsap
            .timeline({
              scrollTrigger: { trigger: cross, start: 'top top', end: 'bottom bottom', scrub: 0.8 },
            })
            .fromTo(
              '[data-cross-first]',
              { scale: 1.08 },
              { scale: 1, yPercent: -7, ease: 'none' },
              0,
            )
            .to(
              '[data-cross-second]',
              { clipPath: 'inset(0% 0 0)', ease: 'none', duration: 0.5 },
              0.45,
            );
          if (!mobile)
            gsap.fromTo(
              '[data-scaling-paper]',
              { width: '76%' },
              {
                width: '100%',
                ease: 'none',
                scrollTrigger: {
                  trigger: '[data-scaling-paper]',
                  start: 'top 80%',
                  end: 'top 10%',
                  scrub: 0.6,
                },
              },
            );
          const footer = root.querySelector('footer');
          gsap.fromTo(
            footer,
            { yPercent: -35 },
            {
              yPercent: 0,
              ease: 'none',
              scrollTrigger: {
                trigger: footer,
                start: 'top bottom',
                end: 'bottom bottom',
                scrub: true,
              },
            },
          );
          return () => {
            observer.disconnect();
            document.removeEventListener('visibilitychange', visible);
            splits.forEach((split) => split.revert());
          };
        },
      );
      let disposed = false;
      void document.fonts.ready.then(() => {
        if (!disposed) ScrollTrigger.refresh();
      });
      return () => {
        disposed = true;
        media.revert();
      };
    },
    { scope },
  );
}
