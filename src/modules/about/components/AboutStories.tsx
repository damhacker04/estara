'use client';

import Image from 'next/image';
import { useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { moments } from '../content/about.content';
import { useReviewSwipe } from '../motion/useReviewSwipe';
import styles from './About.module.css';

gsap.registerPlugin(useGSAP, SplitText);
export function AboutStories() {
  const scope = useRef<HTMLElement>(null);
  const [slide, setSlide] = useState<{ active: number; previous: number | null }>({
    active: 0,
    previous: null,
  });
  const move = (index: number) =>
    setSlide((value) =>
      index === value.active ? value : { active: index, previous: value.active },
    );
  const step = (direction: number) =>
    setSlide((value) => ({
      active: (value.active + direction + moments.length) % moments.length,
      previous: value.active,
    }));
  const swipe = useReviewSwipe(step);
  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add('(prefers-reduced-motion: no-preference)', () => {
        const text = scope.current?.querySelector('[data-quote-copy]');
        if (!text) return;
        const split = SplitText.create(text, {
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
            return gsap.from(self.lines, {
              yPercent: 140,
              onComplete: () => {
                gsap.set(self.masks, { overflow: 'visible' });
              },
              duration: 0.85,
              stagger: 0.08,
              ease: 'power3.out',
              delay: slide.previous === null ? 0 : 0.2,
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
    { scope, dependencies: [slide.active], revertOnUpdate: true },
  );
  return (
    <section
      ref={scope}
      className={styles.stories}
      aria-roledescription="carousel"
      aria-label="Review Estara — contoh ulasan"
      {...swipe}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          step(e.key === 'ArrowRight' ? 1 : -1);
        }
      }}
    >
      <p className={styles.reviewNotice}>Contoh ulasan · nama dan isi masih dummy</p>
      <span className={styles.quoteMark} aria-hidden="true">
        “
      </span>
      <div className={styles.quoteStage}>
        {moments.map((item, index) => (
          <div
            key={item.photo}
            className={styles.quotePhoto}
            data-state={
              index === slide.active ? 'active' : index === slide.previous ? 'previous' : 'hidden'
            }
            aria-hidden="true"
          >
            <Image
              src={item.photo}
              alt=""
              fill
              sizes="(max-width: 600px) 40vw, 26vw"
              draggable={false}
            />
          </div>
        ))}
        {slide.previous !== null && (
          <div
            key={`out-${slide.previous}`}
            className={`${styles.quoteCopy} ${styles.quoteOutgoing}`}
            aria-hidden="true"
          >
            <div data-quote-outgoing>{moments[slide.previous].text}</div>
          </div>
        )}
        <div key={slide.active} className={styles.quoteCopy}>
          <div data-quote-copy>{moments[slide.active].text}</div>
          <p>{moments[slide.active].title}</p>
        </div>
      </div>
      <button
        className={styles.nextClicker}
        aria-label="Review berikutnya"
        onClick={() => step(1)}
      />
      <div className={styles.reviewControls} role="group" aria-label="Navigasi review">
        <button
          type="button"
          className={styles.reviewArrow}
          aria-label="Review sebelumnya"
          onClick={() => step(-1)}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            aria-hidden="true"
          >
            <path d="M19 12H5m6-6-6 6 6 6" />
          </svg>
        </button>
        <div className={styles.dots}>
          {moments.map((item, index) => (
            <button
              key={item.title}
              aria-label={`Tampilkan review ${index + 1}`}
              aria-pressed={slide.active === index}
              onClick={() => move(index)}
            >
              <span />
            </button>
          ))}
        </div>
        <button
          type="button"
          className={styles.reviewArrow}
          aria-label="Review berikutnya"
          onClick={() => step(1)}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            aria-hidden="true"
          >
            <path d="M5 12h14m-6-6 6 6-6 6" />
          </svg>
        </button>
      </div>
      <p className="sr-only" aria-live="polite">
        {moments[slide.active].title} {slide.active + 1} dari {moments.length}
      </p>
    </section>
  );
}
