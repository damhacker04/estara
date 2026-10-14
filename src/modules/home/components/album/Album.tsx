'use client';
import Image from 'next/image';
import { useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import { heroPhotos, type HeroPhoto } from '../../content/hero.content';
import { useReducedMotion } from '@/shared/motion/useReducedMotion';
import styles from './Album.module.css';

gsap.registerPlugin(Flip);
export interface AlbumSelection {
  photo: HeroPhoto;
  rect: { left: number; top: number; width: number; height: number };
}
export function Album({
  selection,
  onClose,
  onSound,
}: {
  selection: AlbumSelection;
  onClose: () => void;
  onSound: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const scroll = useRef<HTMLDivElement>(null);
  const [grid, setGrid] = useState(false);
  const busy = useRef(false);
  const reduced = useReducedMotion();
  const photos = [
    selection.photo,
    ...heroPhotos.filter((p) => p.id !== selection.photo.id),
    ...heroPhotos.slice(0, 5),
  ];
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
      dialog.close();
    };
  }, []);
  const { contextSafe } = useGSAP(
    () => {
      const figures = gsap.utils.toArray<HTMLElement>('[data-album-photo]', ref.current);
      if (reduced) return;
      const origin = selection.rect;
      busy.current = true;
      const tl = gsap.timeline({
        onComplete: () => {
          busy.current = false;
        },
      });
      tl.fromTo(
        ref.current,
        { backgroundColor: 'transparent' },
        { backgroundColor: 'var(--color-paper)', duration: 0.7 },
      );
      const stackWidth = Math.min(window.innerWidth * 0.2, 290);
      figures.forEach((figure, i) => {
        const bounds = figure.getBoundingClientRect();
        const start = {
          x: origin.left - bounds.left,
          y: origin.top - bounds.top,
          scaleX: origin.width / bounds.width,
          scaleY: origin.height / bounds.height,
          transformOrigin: 'top left',
          opacity: i === 0 ? 1 : 0,
        };
        const stack = {
          x: window.innerWidth / 2 - stackWidth / 2 - bounds.left + ((i % 3) - 1) * 18,
          y: window.innerHeight * 0.38 - bounds.top + (i % 4) * 28,
          scaleX: stackWidth / bounds.width,
          scaleY: (stackWidth * 1.4) / bounds.height,
          opacity: 1,
          duration: 0.55,
          ease: 'power2.inOut',
        };
        tl.fromTo(figure, start, stack, i * 0.018);
        tl.to(
          figure,
          { x: 0, y: 0, scaleX: 1, scaleY: 1, duration: 0.95, ease: 'power3.inOut' },
          0.6 + i * 0.025,
        );
      });
      tl.from('[data-album-ui]', { opacity: 0, y: 8, duration: 0.45, stagger: 0.04 }, 1.2);
    },
    { scope: ref, dependencies: [], revertOnUpdate: true },
  );
  const changeView = () =>
    contextSafe(() => {
      if (busy.current) return;
      busy.current = true;
      onSound();
      const state = Flip.getState('[data-album-photo]', { props: 'width,height' });
      scroll.current?.scrollTo({ top: 0, behavior: 'instant' });
      flushSync(() => setGrid(!grid));
      Flip.from(state, {
        duration: reduced ? 0 : 1.05,
        ease: 'power3.inOut',
        absolute: true,
        stagger: 0.035,
        onComplete: () => {
          busy.current = false;
        },
      });
    })();
  const close = () =>
    contextSafe(() => {
      if (busy.current) return;
      busy.current = true;
      onSound();
      gsap.to(ref.current, { opacity: 0, duration: reduced ? 0 : 0.5, onComplete: onClose });
    })();
  return (
    <dialog
      ref={ref}
      className={styles.album}
      aria-label={`Album ${selection.photo.title}`}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <button className={styles.close} onClick={close} data-album-ui>
        CLOSE
      </button>
      <div ref={scroll} className={styles.scroller}>
        <div className={styles.layout} data-grid={grid}>
          <div className={styles.photos}>
            {photos.map((photo, i) => (
              <figure
                key={`${photo.id}-${i}`}
                data-album-photo
                data-flip-id={`album-${i}`}
                className={styles.figure}
              >
                <div className={styles.image}>
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    sizes={grid ? '15vw' : '(max-width:600px) 90vw, 55vw'}
                    style={{
                      objectFit: 'cover',
                      objectPosition: photo.position,
                      filter: i % 4 === 1 ? 'grayscale(1)' : 'none',
                    }}
                  />
                </div>
                <figcaption>({String(i + 1).padStart(2, '0')})</figcaption>
              </figure>
            ))}
          </div>
          <aside className={styles.description} data-album-ui>
            <h2>{selection.photo.title}</h2>
            <p>
              Merayakan perjalanan, senyum lega, dan orang-orang yang membuat hari wisudamu berarti.
            </p>
            <dl>
              <dt>SESI</dt>
              <dd>{selection.photo.category}</dd>
              <dt>ESTARA</dt>
              <dd>Graduation photography</dd>
            </dl>
            <p className={styles.credit}>Foto ilustrasi, bukan portofolio Estara.</p>
            <a href={selection.photo.creditUrl} target="_blank" rel="noopener noreferrer">
              Foto pembuka: {selection.photo.credit} ↗
            </a>
          </aside>
        </div>
      </div>
      <div className={styles.view} data-album-ui aria-label="Tampilan album">
        <button
          aria-pressed={!grid}
          onClick={() => {
            if (grid) changeView();
          }}
        >
          GALLERY VIEW
        </button>
        <button
          aria-pressed={grid}
          onClick={() => {
            if (!grid) changeView();
          }}
        >
          GRID
        </button>
      </div>
    </dialog>
  );
}
