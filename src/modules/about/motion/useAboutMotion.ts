'use client';

import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import type { RefObject } from 'react';

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

export function useAboutMotion(scope: RefObject<HTMLElement | null>, enabled: boolean) {
  useGSAP(
    () => {
      if (!enabled) return;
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
            .timeline({
              defaults: { ease: 'power3.out' },
              scrollTrigger: {
                trigger: '[data-about-title]',
                start: 'top 85%',
                toggleActions: 'play none none none',
              },
            })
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
                  yPercent: -140,
                  duration: 0.65,
                  stagger: 0.025,
                  ease: 'power3.inOut',
                },
                '+=3.2',
              )
              .set(word, { autoAlpha: 0 })
              .set(next.querySelectorAll('span'), { yPercent: 140 })
              .set(next, { autoAlpha: 1 })
              .fromTo(
                next.querySelectorAll('span'),
                { yPercent: 140 },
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
                  gsap.set(self.masks, {
                    paddingBottom: '0.22em',
                    marginBottom: '-0.22em',
                    paddingTop: '0.08em',
                    marginTop: '-0.08em',
                  });
                  if (seen) {
                    gsap.set(self.masks, { overflow: 'visible' });
                    return;
                  }
                  return gsap.from(self.lines, {
                    yPercent: 140,
                    onComplete: () => {
                      gsap.set(self.masks, { overflow: 'visible' });
                    },
                    duration: 1,
                    stagger: 0.09,
                    ease: 'power3.out',
                    scrollTrigger: {
                      trigger: element,
                      start: 'top 88%',
                      toggleActions: 'play none none none',
                      onEnter: () => {
                        seen = true;
                      },
                    },
                  });
                },
              });
              splits.push(split);
            });
          gsap.utils
            .toArray<HTMLElement>('ul[data-reveal], [data-campus-reveal]', root)
            .forEach((element) =>
              gsap.from(element, {
                opacity: 0,
                y: 25,
                duration: 1,
                scrollTrigger: {
                  trigger: element,
                  start: 'top 90%',
                  toggleActions: 'play none none none',
                },
              }),
            );
          gsap.utils.toArray<HTMLElement>('[data-photo-reveal]', root).forEach((mask) => {
            if (mobile && mask.hasAttribute('data-cross-reveal')) return;
            const trigger = mask.hasAttribute('data-cross-reveal')
              ? root.querySelector('[data-cross-section]')
              : mask.parentElement;
            const reveal = gsap
              .timeline({
                defaults: { duration: 1.45, ease: 'power3.inOut' },
              })
              .fromTo(
                mask,
                { clipPath: 'inset(100% 0 0)' },
                { clipPath: 'inset(0% 0 0)', clearProps: 'clipPath' },
              )
              .fromTo(
                mask.querySelectorAll('img'),
                { scale: 1.12, yPercent: 4 },
                { scale: 1, yPercent: 0, clearProps: 'transform' },
                0,
              );
            ScrollTrigger.create({
              trigger,
              animation: reveal,
              start: 'top 92%',
              toggleActions: 'play none none none',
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
          if (!mobile) {
            const cross = root.querySelector('[data-cross-section]');
            gsap.fromTo(
              '[data-cross-first]',
              { scale: 1.08 },
              {
                scale: 1,
                yPercent: -7,
                ease: 'none',
                scrollTrigger: {
                  trigger: cross,
                  start: 'top top',
                  end: 'bottom bottom',
                  scrub: 0.8,
                },
              },
            );
            // Finish the dissolve even when scrolling stops, so no ghosted frame is left visible.
            const backgroundSwitch = gsap
              .timeline({ defaults: { duration: 0.6, ease: 'power2.inOut' } })
              .to('[data-cross-second]', { opacity: 1 }, 0)
              .to('[data-cross-first]', { opacity: 0 }, 0);
            ScrollTrigger.create({
              trigger: root.querySelector('[data-scaling-paper]'),
              start: 'top 10%',
              animation: backgroundSwitch,
              toggleActions: 'play none none reverse',
            });
          }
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
          if (!mobile) {
            const footer = root.querySelector('#contact');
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
          }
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
    { scope, dependencies: [enabled], revertOnUpdate: true },
  );
}
