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
import { PhotoZoom, type ZoomSelection } from './PhotoZoom';
import { albumInfo } from '../../content/album.content';
import { MobileNavigation, type MobileDestination } from '../navigation/MobileNavigation';
import { animateMobileAlbumOpening } from '../../motion/album.motion';

const description =
  'Merayakan perjalanan, senyum lega, dan orang-orang yang membuat hari wisudamu berarti.';

gsap.registerPlugin(Flip);
export interface AlbumSelection {
  photo: HeroPhoto;
  rect: { left: number; top: number; width: number; height: number };
}
export function Album({
  selection,
  onClose,
  onSound,
  onScrollSound,
  onCloseStart,
}: {
  selection: AlbumSelection;
  onClose: (destination?: MobileDestination) => void;
  onSound: () => void;
  onScrollSound: () => void;
  onCloseStart: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const scroll = useRef<HTMLDivElement>(null);
  const [grid, setGrid] = useState(false);
  const busy = useRef(false);
  const [zoom, setZoom] = useState<ZoomSelection | null>(null);
  const reduced = useReducedMotion();
  const photos = [
    selection.photo,
    ...heroPhotos.filter((p) => p.id !== selection.photo.id),
    ...heroPhotos.slice(0, 5),
  ];
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    const root = document.documentElement;
    const previousRootOverflow = root.style.overflow;
    const previous = document.body.style.overflow;
    root.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    return () => {
      root.style.overflow = previousRootOverflow;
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
      if (window.matchMedia('(max-width: 600px)').matches) {
        animateMobileAlbumOpening(tl, ref.current!, figures, origin);
        tl.set(scroll.current, { overflow: 'hidden' }, 0);
        tl.set(scroll.current, { clearProps: 'overflow' });
        tl.set(figures, { clearProps: 'zIndex' });
        return;
      }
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
  const close = (destination?: MobileDestination) => {
    if (busy.current) return;
    busy.current = true;
    onSound();
    // Start the hero outside the album GSAP context so unmounting the album
    // cannot revert the newly created wordmark entrance timeline.
    flushSync(onCloseStart);
    contextSafe(() => {
      gsap.to(ref.current, {
        opacity: 0,
        duration: reduced ? 0 : 0.3,
        onComplete: () => onClose(destination),
      });
    })();
  };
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
      <MobileNavigation onNavigate={close} onSound={onSound} />
      <div ref={scroll} className={styles.scroller} onScroll={onScrollSound}>
        <div className={styles.layout} data-grid={grid}>
          <aside className={styles.description} data-album-ui>
            <h2 data-album-title>{selection.photo.title}</h2>
            <p>
              {description.split(' ').map((word, index) => (
                <span key={index}>
                  <span data-album-word>{word}</span>{' '}
                </span>
              ))}
            </p>
            <div className={styles.metadata}>
              <h3 data-album-info>INFO:</h3>
              <dl>
                {albumInfo.map(({ label, value }) => (
                  <div key={label} data-album-info>
                    <dt>{label}:</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </aside>
          <div className={styles.photos}>
            {photos.map((photo, i) => (
              <figure
                key={`${photo.id}-${i}`}
                data-album-photo
                data-flip-id={`album-${i}`}
                className={styles.figure}
              >
                <button
                  className={styles.image}
                  aria-label={`Perbesar foto ${i + 1}`}
                  onClick={(event) => {
                    if (busy.current) return;
                    const trigger = event.currentTarget;
                    const rect = trigger.getBoundingClientRect();
                    onSound();
                    setZoom({
                      photo,
                      trigger,
                      monochrome: i % 4 === 1,
                      rect: {
                        left: rect.left,
                        top: rect.top,
                        width: rect.width,
                        height: rect.height,
                      },
                    });
                  }}
                >
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    sizes={grid ? '(max-width:600px) 91vw, 15vw' : '(max-width:600px) 91vw, 55vw'}
                    loading={i < 2 ? 'eager' : 'lazy'}
                    style={{
                      objectFit: 'cover',
                      objectPosition: photo.position,
                      filter: i % 4 === 1 ? 'grayscale(1)' : 'none',
                    }}
                  />
                </button>
                <figcaption>[{String(i + 1).padStart(3, '0')}]</figcaption>
              </figure>
            ))}
          </div>
        </div>
        <div className={styles.mobileBack}>
          <button onClick={() => close('index')}>Kembali</button>
        </div>
      </div>
      <nav className={styles.view} data-album-ui aria-label="Tampilan album">
        <button aria-pressed={grid} onClick={changeView}>
          <svg
            key={grid ? 'gallery' : 'grid'}
            className={styles.gridIcon}
            viewBox="0 0 18 18"
            fill="currentColor"
            aria-hidden="true"
            focusable="false"
          >
            {grid ? (
              <>
                <circle cx="8" cy="4.5" r="2.25" />
                <circle cx="5" cy="10.5" r="2.25" />
                <circle cx="12.5" cy="13" r="2.25" />
              </>
            ) : (
              <>
                <rect x="2" y="2" width="6" height="6" />
                <rect x="10" y="2" width="6" height="6" />
                <rect x="2" y="10" width="6" height="6" />
                <rect x="10" y="10" width="6" height="6" />
              </>
            )}
          </svg>{' '}
          CHANGE VIEW
        </button>
        <button onClick={() => close()}>CLOSE</button>
      </nav>
      {zoom && (
        <PhotoZoom
          selection={zoom}
          reduced={reduced}
          onClose={() => setZoom(null)}
          onSound={onSound}
          onScrollSound={onScrollSound}
        />
      )}
    </dialog>
  );
}
