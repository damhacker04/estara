'use client';

import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { RefObject } from 'react';

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function useAboutMotion(scope: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const root = scope.current!;
      const media = gsap.matchMedia();
      media.add('(prefers-reduced-motion: no-preference)', () => {
        const entrance = gsap.timeline({ defaults: { ease: 'power3.out' } });
        entrance
          .from('[data-about-header]', { opacity: 0, y: -10, duration: 0.7 }, 0.15)
          .from('[data-title-line]', { yPercent: 110, duration: 1.25, stagger: 0.12 }, 0.2)
          .from('[data-collage-card]', { opacity: 0, y: 75, duration: 1.2, stagger: 0.1 }, 0.5);

        const words = gsap.utils.toArray<HTMLElement>('[data-changing-word]', root);
        gsap.set(words.slice(1), { autoAlpha: 0 });
        const rotation = gsap.timeline({ repeat: -1 });
        rotation
          .set(words, { autoAlpha: 0 }, 0)
          .set(words[0], { autoAlpha: 1 }, 0)
          .set('[data-changing-word] span', { yPercent: 0 }, 0);
        words.forEach((word, index) => {
          const next = words[(index + 1) % words.length];
          rotation
            .to(
              word.querySelectorAll('span'),
              {
                yPercent: -110,
                duration: 0.7,
                stagger: 0.035,
                ease: 'power3.inOut',
              },
              '+=2.8',
            )
            .set(word, { autoAlpha: 0 })
            .set(next, { autoAlpha: 1 })
            .fromTo(
              next.querySelectorAll('span'),
              { yPercent: 110 },
              {
                yPercent: 0,
                duration: 0.85,
                stagger: 0.035,
                ease: 'power3.out',
                immediateRender: false,
              },
            );
        });
        const visibility = new IntersectionObserver(([entry]) => {
          if (entry.isIntersecting && !document.hidden) rotation.resume();
          else rotation.pause();
        });
        const title = root.querySelector('[data-about-title]')!;
        visibility.observe(title);
        const pauseOnHidden = () => {
          if (document.hidden) rotation.pause();
          else if (title.getBoundingClientRect().bottom > 0) rotation.resume();
        };
        document.addEventListener('visibilitychange', pauseOnHidden);

        gsap.utils.toArray<HTMLElement>('[data-reveal]', root).forEach((element) => {
          gsap.from(element, {
            y: 40,
            opacity: 0,
            duration: 1.1,
            ease: 'power3.out',
            scrollTrigger: { trigger: element, start: 'top 92%', once: true },
          });
        });
        gsap.utils.toArray<HTMLElement>('[data-parallax]', root).forEach((element) => {
          const distance = Number(element.dataset.parallax);
          gsap.fromTo(
            element,
            { yPercent: -distance },
            {
              yPercent: distance,
              ease: 'none',
              scrollTrigger: {
                trigger: element.parentElement,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.8,
              },
            },
          );
        });
        gsap.fromTo(
          '[data-scaling-image]',
          { clipPath: 'inset(12% 15% 12% 15%)' },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            ease: 'none',
            scrollTrigger: {
              trigger: '[data-scaling-section]',
              start: 'top 85%',
              end: 'top 15%',
              scrub: 0.8,
            },
          },
        );
        return () => {
          visibility.disconnect();
          document.removeEventListener('visibilitychange', pauseOnHidden);
        };
      });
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
