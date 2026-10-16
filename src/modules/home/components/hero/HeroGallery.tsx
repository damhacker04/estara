'use client';

import { ContentImage } from '../ContentImage';
import { useRef } from 'react';
import type { AlbumCard } from '../../types';
import type { GalleryMode } from '../../motion/hero.motion-config';
import { useGalleryMotion } from '../../motion/useGalleryMotion';
import styles from './Hero.module.css';

interface Props {
  photos: AlbumCard[];
  mode: GalleryMode;
  reducedMotion: boolean;
  onScrollSound: () => void;
  onSelect: (photo: AlbumCard, element: HTMLButtonElement) => void;
}

export function HeroGallery({ photos, mode, reducedMotion, onSelect, onScrollSound }: Props) {
  const scope = useRef<HTMLDivElement>(null);
  const contentKey = photos
    .map((photo) => `${photo.id}:${photo.src}:${photo.position}:${photo.monochrome}`)
    .join('|');
  const { step, seek } = useGalleryMotion({
    scope,
    mode,
    reducedMotion,
    onScrollSound,
    contentKey,
  });

  return (
    <>
      <div
        id="hero-gallery"
        ref={scope}
        className={styles.galleryViewport}
        data-gallery-viewport
        role="region"
        aria-label="Galeri foto wisuda. Geser atau gunakan tombol panah."
        tabIndex={0}
      >
        <canvas className={styles.lensCanvas} data-lens-canvas aria-hidden="true" />
        <div className={styles.galleryTrack} data-gallery-track>
          {[0, 1, 2].map((copy) => (
            <div
              key={copy}
              className={styles.galleryGroup}
              data-gallery-group
              aria-hidden={copy !== 1 ? true : undefined}
            >
              {photos.map((photo) => (
                <button
                  key={`${copy}-${photo.id}`}
                  className={`${styles.photoCard} ${photo.monochrome ? styles.monochrome : ''}`}
                  data-photo-card
                  data-src={photo.src}
                  data-mono={photo.monochrome}
                  data-position={photo.position}
                  tabIndex={copy === 1 ? 0 : -1}
                  onClick={(event) => onSelect(photo, event.currentTarget)}
                  aria-label={`Lihat foto ${photo.title}`}
                >
                  <ContentImage
                    src={photo.src}
                    alt={copy === 1 ? photo.alt : ''}
                    fill
                    sizes="(max-width: 600px) 45vw, (max-width: 900px) 24vw, 14vw"
                    priority={copy === 0 || copy === 1}
                    draggable={false}
                    style={{ objectPosition: photo.position }}
                  />
                </button>
              ))}
            </div>
          ))}
        </div>
        {!photos.length && <p className={styles.emptyGallery}>Album sedang disiapkan.</p>}
        <p className={styles.albumHint} data-hero-detail>
          <span className={styles.desktopAlbumHint}>Klik untuk membuka album</span>
          <span className={styles.mobileAlbumHint}>Ketuk untuk membuka album</span>
        </p>
      </div>
      <div
        className={styles.tickMarks}
        role="group"
        aria-label="Navigasi posisi galeri"
        data-hero-detail
      >
        {Array.from({ length: 13 }, (_, index) => (
          <button
            key={index}
            type="button"
            disabled={!photos.length}
            data-gallery-marker
            aria-label={`Tampilkan posisi galeri ${index + 1}`}
            onClick={() => seek(index / 12)}
          >
            <i data-tick aria-hidden="true" />
          </button>
        ))}
      </div>
      <div className={styles.galleryNavigation} data-hero-detail>
        <button disabled={!photos.length} onClick={() => step(-1)} aria-label="Foto sebelumnya">
          ←
        </button>
        <span>DRAG TO EXPLORE</span>
        <button disabled={!photos.length} onClick={() => step(1)} aria-label="Foto berikutnya">
          →
        </button>
      </div>
    </>
  );
}
