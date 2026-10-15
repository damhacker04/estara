'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { heroPhotos } from '../../content/hero.content';
import { useReducedMotion } from '@/shared/motion/useReducedMotion';
import styles from './Intro.module.css';

export function Intro({
  onEnter,
  onPrepareSound,
}: {
  onEnter: () => void;
  onPrepareSound: (sound: boolean) => void;
}) {
  const scope = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const [ready, setReady] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const reduced = useReducedMotion();
  const exiting = useRef(false);
  const previousOverflow = useRef('');
  const exitTween = useRef<gsap.core.Tween | null>(null);
  const enter = useCallback(
    (sound: boolean) => {
      if (exiting.current) return;
      exiting.current = true;
      onPrepareSound(sound);
      setLeaving(true);
      exitTween.current = gsap.to(scope.current, {
        opacity: 0,
        duration: reduced ? 0 : 0.45,
        onComplete: () => {
          document.body.style.overflow = previousOverflow.current;
          onEnter();
        },
      });
    },
    [onEnter, onPrepareSound, reduced],
  );
  useEffect(() => {
    if (!ready) return;
    const mobile = window.matchMedia('(max-width: 600px)');
    const autoEnter = () => {
      if (mobile.matches) enter(false);
    };
    autoEnter();
    mobile.addEventListener('change', autoEnter);
    return () => mobile.removeEventListener('change', autoEnter);
  }, [ready, enter]);
  useEffect(() => {
    const overflow = document.body.style.overflow;
    previousOverflow.current = overflow;
    const restoration = window.history.scrollRestoration;
    window.history.scrollRestoration = 'manual';
    window.history.replaceState(
      window.history.state,
      '',
      window.location.pathname + window.location.search,
    );
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = overflow;
      window.history.scrollRestoration = restoration;
      exitTween.current?.kill();
    };
  }, []);
  useGSAP(
    () => {
      let disposed = false;
      const progress = { value: 0 };
      const photos = heroPhotos.slice(0, 5).map(
        (photo) =>
          new Promise<void>((resolve) => {
            const image = new window.Image();
            image.onload = () => resolve();
            image.onerror = () => resolve();
            image.src = photo.src;
          }),
      );
      const tl = gsap.timeline();
      tl.fromTo(
        '[data-intro-photo]',
        { autoAlpha: 0, scale: 0.88, y: 32 },
        {
          autoAlpha: 1,
          scale: 1,
          y: 0,
          duration: reduced ? 0 : 1.1,
          stagger: reduced ? 0 : 0.28,
          ease: 'power3.out',
        },
      );
      tl.to(
        progress,
        {
          value: 90,
          duration: reduced ? 0 : 2.2,
          ease: 'power1.out',
          onUpdate: () => {
            if (count.current) count.current.textContent = `${Math.round(progress.value)}%`;
          },
        },
        0,
      );
      Promise.all(photos).then(() => {
        if (disposed) return;
        tl.to(progress, {
          value: 100,
          duration: 0.2,
          onUpdate: () => {
            if (count.current) count.current.textContent = `${Math.round(progress.value)}%`;
          },
        })
          .to(
            window.matchMedia('(max-width: 600px)').matches
              ? '[data-loading-caption]'
              : '[data-intro-photo], [data-loading]',
            { opacity: 0, duration: reduced ? 0 : 0.65, stagger: 0.04 },
            '+=.2',
          )
          .call(() => setReady(true));
      });
      return () => {
        disposed = true;
        tl.kill();
      };
    },
    { scope, dependencies: [reduced], revertOnUpdate: true },
  );
  return (
    <div ref={scope} className={styles.intro} aria-label="Pembuka Estara">
      <span ref={count} className={styles.count} data-loading aria-hidden="true">
        0%
      </span>
      {!ready && (
        <div className="sr-only" role="status">
          Menyiapkan foto Estara.
        </div>
      )}
      {heroPhotos.slice(0, 5).map((photo, i) => (
        <div key={photo.id} className={styles.photo} data-intro-photo data-index={i}>
          <Image
            src={photo.src}
            alt=""
            fill
            sizes="22vw"
            priority
            style={{ objectFit: 'cover', objectPosition: photo.position }}
          />
        </div>
      ))}
      <span className={styles.loading} data-loading data-loading-caption>
        Experience is loading…
      </span>
      {ready && (
        <div className={styles.gate}>
          <p>
            THIS SITE USES SOUND EFFECTS TO
            <br />
            ENHANCE THE FEELING OF IMMERSION
          </p>
          <div className={styles.choices}>
            <button disabled={leaving} onClick={() => enter(true)}>
              <span className={styles.buttonLabel}>START WITH SOUND</span>
            </button>
            <button disabled={leaving} onClick={() => enter(false)}>
              <span>START WITHOUT SOUND</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
