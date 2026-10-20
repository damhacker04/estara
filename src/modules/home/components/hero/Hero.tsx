'use client';

import Link from 'next/link';
import { BookingLink } from '@/modules/booking/components/BookingLink';
import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useReducedMotion } from '@/shared/motion/useReducedMotion';
import { Intro } from '../intro/Intro';
import type { AlbumSelection } from '../album/Album';
import { AlbumLoader } from '../album/AlbumLoader';
import { useHomeContent } from '../../hooks/useHomeContent';
import { useAlbumPreload } from '../../hooks/useAlbumPreload';
import type { HomeContent } from '../../types';
import { PreviewTools } from '@/sanity/preview/PreviewTools';
import { useSound } from '../../motion/useSound';
import type { GalleryMode } from '../../motion/hero.motion-config';
import { useHeroEntrance } from '../../motion/useHeroEntrance';
import { HeroWordmark } from './HeroWordmark';
import { HeroGallery } from './HeroGallery';
import styles from './Hero.module.css';
import { MobileNavigation } from '../navigation/MobileNavigation';
import { scrollToSection } from '@/shared/motion/scrollToSection';
import { useHomeExperience } from '../HomeExperience';
import { useSiteContent } from '@/modules/about/components/SiteContentProvider';
import { useEditor, useEdit } from '@/sanity/preview/EditorProvider';

export function Hero({
  initialContent,
  preview = false,
  previewDrafts = false,
  requestedAlbum = null,
  previewError = '',
}: {
  initialContent: HomeContent;
  preview?: boolean;
  previewDrafts?: boolean;
  requestedAlbum?: string | null;
  previewError?: string;
}) {
  const { content, error } = useHomeContent(initialContent, preview, previewError);
  const { resource: albums, warm: warmAlbum } = useAlbumPreload(content.cards, preview);
  const { quiet } = useEditor();
  const editHome = useEdit('homePage', 'homePage', content.source === 'sanity');
  const { error: siteError } = useSiteContent();
  const scope = useRef<HTMLElement>(null);
  const [mode, setMode] = useState<GalleryMode>('ribbon');
  const [selection, setSelection] = useState<AlbumSelection | null>(
    requestedAlbum ? { id: requestedAlbum } : null,
  );
  const [routeAlbum, setRouteAlbum] = useState(requestedAlbum);
  if (routeAlbum !== requestedAlbum) {
    setRouteAlbum(requestedAlbum);
    setSelection(requestedAlbum ? { id: requestedAlbum } : null);
  }
  const { started, start } = useHomeExperience();
  useEffect(() => {
    if (preview) start();
  }, [preview, start]);

  const [entrance, setEntrance] = useState(0);
  const [returning, setReturning] = useState(false);
  const sound = useSound();
  const reducedMotion = useReducedMotion();
  useHeroEntrance(scope, started && !quiet, entrance);

  return (
    <>
      {!started && !preview && (
        <Intro
          photos={content.cards}
          onPrepareSound={(enabled) => {
            void sound.setEnabled(enabled).then(() => {
              if (enabled) sound.play();
            });
          }}
          onEnter={() => {
            window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
            start();
          }}
        />
      )}
      <section
        id="index"
        tabIndex={-1}
        ref={scope}
        data-started={started}
        data-quiet={quiet || undefined}
        data-album-hidden={selection !== null && !returning}
        onClickCapture={(event) => {
          if ((event.target as Element).closest('button, a')) sound.play();
        }}
        inert={!started || selection !== null}
        className={styles.hero}
        aria-label="Estara graduation photography"
      >
        <a className={styles.skipLink} href="#hero-gallery">
          Lewati ke kontrol galeri
        </a>
        <nav className={styles.nav} aria-label="Navigasi utama" data-hero-detail>
          <Link href="#index" aria-current="location">
            ( INDEX )
          </Link>
          <span>/</span>
          <Link
            href="#about"
            onClick={(event) => {
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
              event.preventDefault();
              scrollToSection('about');
            }}
          >
            ABOUT
          </Link>
          <span>/</span>
          <button onClick={() => scrollToSection('contact')}>CONTACT</button>
        </nav>
        <MobileNavigation onNavigate={scrollToSection} />
        <HeroWordmark />
        <div className={styles.outerCorners} aria-hidden="true" data-hero-detail>
          <i />
          <i />
          <i />
          <i />
        </div>
        <div className={styles.innerCorners} aria-hidden="true" data-hero-detail>
          <i />
          <i />
          <i />
          <i />
        </div>
        <div id="hero-controls" className={styles.modeControl} data-hero-detail>
          <button
            className={styles.modeButton}
            onClick={() => {
              setMode((value) => (value === 'ribbon' ? 'wave' : 'ribbon'));
            }}
            aria-pressed={mode === 'wave'}
            disabled={reducedMotion || quiet}
          >
            <span className={styles.modeDot} data-active={mode === 'wave'} />
            CHANGE ANIMATION
          </button>
          <span className="sr-only" role="status">
            Mode galeri: {mode === 'ribbon' ? 'lensa cembung' : 'lensa cekung'}
          </span>
        </div>
        <HeroGallery
          photos={content.cards}
          mode={mode}
          reducedMotion={reducedMotion}
          onScrollSound={sound.scroll}
          onPrepare={warmAlbum}
          onSelect={(photo, element) => {
            const rect = element.getBoundingClientRect();

            setSelection({
              id: photo.id,
              rect: { left: rect.left, top: rect.top, width: rect.width, height: rect.height },
            });
          }}
        />
        {quiet && (
          <div className={styles.editorAlbums}>
            <button {...editHome('featuredAlbums')}>Atur album Beranda</button>
            <label>
              Buka album{' '}
              <select
                value=""
                onChange={(event) => {
                  if (event.target.value) setSelection({ id: event.target.value });
                }}
              >
                <option value="">Pilih album untuk diperiksa</option>
                {content.cards.map((card) => (
                  <option key={card.id} value={card.id}>
                    {card.title}
                  </option>
                ))}
              </select>
            </label>
          </div>
        )}
        <p className={styles.mobileCaption} data-hero-detail>
          Merayakan perjalananmu.
          <br />
          Mengabadikan hari wisuda
          <br />
          yang selalu berarti.
        </p>
        <button
          className={styles.explore}
          data-hero-detail
          onClick={() => scrollToSection('about')}
        >
          Explore <span aria-hidden="true">↓</span>
        </button>
      </section>
      <BookingLink enabled={started && selection === null} />
      {selection && started && (
        <AlbumLoader
          key={selection.id}
          preview={preview}
          resource={albums}
          selection={selection}
          onSound={sound.play}
          onScrollSound={sound.scroll}
          onCloseStart={() => {
            // Reveal the hero from its top, even if the page moved before opening.
            window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
            setReturning(true);
            setEntrance((v) => v + 1);
          }}
          onClose={(destination) => {
            // Finish dialog cleanup (including native focus restoration) before positioning.
            flushSync(() => {
              setSelection(null);
              setReturning(false);
            });
            if (destination === 'about' || destination === 'contact') {
              requestAnimationFrame(() => scrollToSection(destination));
            } else {
              scope.current?.focus({ preventScroll: true });
              window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
            }
          }}
        />
      )}
      {preview && (
        <PreviewTools
          albumOpen={Boolean(selection)}
          error={error || siteError}
          drafts={previewDrafts}
          notice={
            selection && !content.cards.some((card) => card.id === selection.id)
              ? 'Preview album terisolasi: album ini belum tampil di pilihan Beranda.'
              : undefined
          }
        />
      )}
    </>
  );
}
