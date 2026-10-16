'use client';

import { ContentImage } from '@/modules/home/components/ContentImage';
import { useRef, useState } from 'react';
import type { Testimonial } from '../types';
import { useReviewSwipe } from '../motion/useReviewSwipe';
import { useReviewMotion } from '../motion/useReviewMotion';
import styles from './About.module.css';
import { useEditor, useEdit, editAttribute } from '@/sanity/preview/EditorProvider';
import { useSiteContent } from './SiteContentProvider';

export function AboutStories({ items }: { items: Testimonial[] }) {
  const { quiet } = useEditor();
  const {
    content: { about, preview },
  } = useSiteContent();
  const requested = preview?.reviewId;
  const [previousRequested, setPreviousRequested] = useState(requested);
  const scope = useRef<HTMLElement>(null);
  const [slide, setSlide] = useState<{ active: string; previous: string | null }>({
    active: requested || items[0]?.id || '',
    previous: null,
  });
  if (previousRequested !== requested) {
    setPreviousRequested(requested);
    if (requested) setSlide({ active: requested, previous: null });
  }
  const activeId = previousRequested !== requested && requested ? requested : slide.active;
  const active = items.find((item) => item.id === activeId) || items[0];
  const previous = items.find((item) => item.id === slide.previous);
  const edit = useEdit('testimonial', active?.id || '', about.source === 'sanity');
  if (active && active.id !== slide.active) setSlide({ active: active.id, previous: null });
  const activeIndex = items.findIndex((item) => item.id === active?.id);
  const move = (index: number) =>
    setSlide((value) =>
      !items[index] || items[index].id === value.active
        ? value
        : { active: items[index].id, previous: value.active },
    );
  const step = (direction: number) =>
    setSlide((value) => {
      if (items.length < 2) return value;
      const index = Math.max(
        0,
        items.findIndex((item) => item.id === value.active),
      );
      return {
        active: items[(index + direction + items.length) % items.length].id,
        previous: value.active,
      };
    });
  const swipe = useReviewSwipe(step);
  useReviewMotion(
    scope,
    JSON.stringify([active?.id, active?.quote, previous?.quote]),
    Boolean(previous),
    !quiet,
  );
  if (!active) return null;
  return (
    <section
      ref={scope}
      id="testimoni"
      tabIndex={-1}
      className={styles.stories}
      aria-roledescription="carousel"
      aria-label={active.isSample ? 'Review Estara — contoh ulasan' : 'Review Estara'}
      {...(quiet ? {} : swipe)}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          step(e.key === 'ArrowRight' ? 1 : -1);
        }
      }}
    >
      {active.isSample && (
        <p className={styles.reviewNotice}>Contoh ulasan · nama dan isi masih dummy</p>
      )}
      <span className={styles.quoteMark} aria-hidden="true">
        “
      </span>
      <div className={styles.quoteStage}>
        {items.map((item) => (
          <div
            key={item.id}
            className={styles.quotePhoto}
            data-state={
              item.id === active.id ? 'active' : item.id === previous?.id ? 'previous' : 'hidden'
            }
            aria-hidden={quiet && item.id === active.id ? undefined : true}
            data-sanity={
              quiet && item.id === active.id && about.source === 'sanity'
                ? editAttribute('testimonial', item.id, 'photo')
                : undefined
            }
          >
            <ContentImage
              src={item.photo.src}
              alt=""
              fill
              sizes="(max-width: 600px) 40vw, 26vw"
              draggable={false}
              style={{ objectPosition: item.photo.position }}
            />
          </div>
        ))}
        {previous && (
          <div
            key={`out-${previous.id}-${previous.quote}`}
            className={`${styles.quoteCopy} ${styles.quoteOutgoing}`}
            aria-hidden="true"
          >
            <div data-quote-outgoing>{previous.quote}</div>
          </div>
        )}
        <div key={`${quiet}-${active.id}-${active.quote}`} className={styles.quoteCopy}>
          <div data-quote-copy {...edit('quote')}>
            {active.quote}
          </div>
          <p {...edit('reviewerName')}>{active.name}</p>
        </div>
      </div>
      <button
        disabled={items.length < 2}
        className={styles.nextClicker}
        aria-label="Review berikutnya"
        onClick={() => step(1)}
      />
      <div className={styles.reviewControls} role="group" aria-label="Navigasi review">
        <button
          disabled={items.length < 2}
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
          {items.map((item, index) => (
            <button
              key={item.id}
              aria-label={`Tampilkan review ${index + 1}`}
              aria-pressed={active.id === item.id}
              onClick={() => move(index)}
            >
              <span />
            </button>
          ))}
        </div>
        <button
          disabled={items.length < 2}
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
        {active.name} {activeIndex + 1} dari {items.length}
        {active.isSample ? ', contoh ulasan' : ''}
      </p>
    </section>
  );
}
