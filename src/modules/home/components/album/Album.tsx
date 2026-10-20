'use client';
import { ContentImage } from '../ContentImage';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import type { AlbumDetail } from '../../types';
import { useReducedMotion } from '@/shared/motion/useReducedMotion';
import styles from './Album.module.css';
import { PhotoZoom, type ZoomSelection } from './PhotoZoom';
import { MobileNavigation, type MobileDestination } from '../navigation/MobileNavigation';
import { animateMobileAlbumOpening } from '../../motion/album.motion';
import { useEditor, useEdit, itemPath } from '@/sanity/preview/EditorProvider';
import { waitForAlbumImages } from './image-readiness';
import { albumImageSizes } from './album-image-props';

gsap.registerPlugin(Flip);
export interface AlbumSelection {
  id: string;
  rect?: { left: number; top: number; width: number; height: number };
}
export function Album({
  album,
  selection,
  onClose,
  onSound,
  onScrollSound,
  onCloseStart,
  onPrepared,
  onPreparationError,
}: {
  album: AlbumDetail;
  selection: AlbumSelection;
  onClose: (destination?: MobileDestination) => void;
  onSound: () => void;
  onScrollSound: () => void;
  onCloseStart: () => void;
  onPrepared: () => void;
  onPreparationError: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const scroll = useRef<HTMLDivElement>(null);
  const [grid, setGrid] = useState(false);
  const busy = useRef(false);
  const [zoom, setZoom] = useState<ZoomSelection | null>(null);
  const { quiet, toolbarInset } = useEditor();
  const edit = useEdit('album', album.id, album.source === 'sanity');
  const prefersReduced = useReducedMotion();
  const reduced = prefersReduced || quiet;
  const opened = useRef(false);
  const photos = album.photos;
  const [prepared, setPrepared] = useState(false);
  const imageKey = photos.map((photo) => `${photo.id}:${photo.src}`).join('|');
  useEffect(() => {
    if (prepared) return;
    const controller = new AbortController();
    const images = [...ref.current!.querySelectorAll<HTMLImageElement>('[data-album-photo] img')];
    void waitForAlbumImages(images, controller.signal)
      .then(() => {
        if (controller.signal.aborted) return;
        setPrepared(true);
        onPrepared();
      })
      .catch(() => {
        if (!controller.signal.aborted) onPreparationError();
      });
    return () => controller.abort();
  }, [imageKey, prepared, onPrepared, onPreparationError]);
  if (zoom && !photos.some((photo) => photo.id === zoom.photo.id)) setZoom(null);
  useLayoutEffect(() => {
    if (!prepared) return;
    const dialog = ref.current!;
    // A non-top-layer dialog lets Sanity's overlay receive clicks in quiet mode.
    if (quiet) dialog.show();
    else dialog.showModal();
    const about = document.getElementById('about');
    const previousInert = about?.inert;
    if (about) about.inert = true;
    const root = document.documentElement;
    const previousRootOverflow = root.style.overflow;
    const previous = document.body.style.overflow;
    root.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    return () => {
      root.style.overflow = previousRootOverflow;
      document.body.style.overflow = previous;
      if (about) about.inert = previousInert || false;
      dialog.close();
    };
  }, [quiet, prepared]);
  const { contextSafe } = useGSAP(
    () => {
      if (!prepared) return;
      const figures = gsap.utils.toArray<HTMLElement>('[data-album-photo]', ref.current);
      busy.current = false;
      if (opened.current || reduced || !selection.rect || !figures.length) return;
      const origin = selection.rect;
      busy.current = true;
      const tl = gsap.timeline({
        onComplete: () => {
          // React development cleanup can cancel the first setup. Only a completed
          // entrance should prevent a later CMS update from replaying it.
          opened.current = true;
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
    { scope: ref, dependencies: [album.revision, reduced, prepared], revertOnUpdate: true },
  );
  const changeView = () =>
    contextSafe(() => {
      if (busy.current) return;
      busy.current = true;
      onSound();
      const state = Flip.getState(ref.current!.querySelectorAll('[data-album-photo]'), {
        props: 'width,height',
      });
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
      style={quiet ? { top: toolbarInset, height: `calc(100dvh - ${toolbarInset}px)` } : undefined}
      data-album-ready={prepared || undefined}
      aria-label={`Album ${album.title}`}
      onKeyDown={(event) => {
        if (quiet && event.key === 'Escape') {
          event.preventDefault();
          close();
        }
      }}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <MobileNavigation onNavigate={close} onSound={onSound} />
      <div ref={scroll} className={styles.scroller} onScroll={onScrollSound}>
        <div className={styles.layout} data-grid={grid}>
          <aside className={styles.description} data-album-ui>
            <h2 data-album-title {...edit('title')}>
              {album.title}
            </h2>
            <p {...edit('description')}>
              {album.description.split(' ').map((word, index) => (
                <span key={index}>
                  <span data-album-word>{word}</span>{' '}
                </span>
              ))}
            </p>
            {album.info.length > 0 && (
              <div className={styles.metadata}>
                <h3 data-album-info>INFO:</h3>
                <dl>
                  {album.info.map(({ label, value }) => (
                    <div key={label} data-album-info {...edit(`info.${label.toLowerCase()}`)}>
                      <dt>{label}:</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </aside>
          <div className={styles.photos}>
            {photos.map((photo, i) => (
              <figure
                key={photo.id}
                data-album-photo
                data-flip-id={`album-${i}`}
                className={styles.figure}
                {...edit(itemPath('photos', photo.id))}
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
                  <ContentImage
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    sizes={grid ? '(max-width:600px) 91vw, 15vw' : albumImageSizes}
                    loading="eager"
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
          {!photos.length && <p role="status">Foto album sedang disiapkan.</p>}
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
          key={`${zoom.photo.id}-${photos.find((photo) => photo.id === zoom.photo.id)?.src}`}
          selection={{
            ...zoom,
            photo: photos.find((photo) => photo.id === zoom.photo.id) || zoom.photo,
          }}
          reduced={reduced}
          onClose={() => setZoom(null)}
          onSound={onSound}
          onScrollSound={onScrollSound}
        />
      )}
    </dialog>
  );
}
