'use client';

import Image from 'next/image';
import { useRef } from 'react';
import { heroPhotos, type HeroPhoto } from '../../content/hero.content';
import type { GalleryMode } from '../../motion/hero.motion-config';
import { useGalleryMotion } from '../../motion/useGalleryMotion';
import styles from './Hero.module.css';

interface Props {
  mode: GalleryMode;
  paused: boolean;
  reducedMotion: boolean;
  onSelect: (photo: HeroPhoto, element: HTMLButtonElement) => void;
}

export function HeroGallery({ mode, paused, reducedMotion, onSelect }: Props) {
  const scope = useRef<HTMLDivElement>(null);
  const { step } = useGalleryMotion({ scope, mode, paused, reducedMotion });

  return (
    <>
      <div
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
              {heroPhotos.map((photo) => (
                <button
                  key={`${copy}-${photo.id}`}
                  className={`${styles.photoCard} ${photo.id === 'little-joys' ? styles.monochrome : ''}`}
                  data-photo-card
                  data-src={photo.src}
                  data-mono={photo.id === 'little-joys'}
                  data-position={photo.position}
                  tabIndex={copy === 1 ? 0 : -1}
                  onClick={(event) => onSelect(photo, event.currentTarget)}
                  aria-label={`Lihat foto ${photo.title}`}
                >
                  <Image
                    src={photo.src}
                    alt={copy === 1 ? photo.alt : ''}
                    fill
                    sizes="(max-width: 600px) 42vw, (max-width: 900px) 24vw, 14vw"
                    priority={copy === 0 || copy === 1}
                    draggable={false}
                    style={{ objectPosition: photo.position }}
                  />
                  <span className={styles.photoCaption}>
                    {photo.category}
                    <span aria-hidden="true">↗</span>
                  </span>
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className={styles.tickMarks} data-hero-detail>
        {Array.from({ length: 13 }, (_, index) => (
          <i key={index} data-tick aria-hidden="true" />
        ))}
        <input
          type="range"
          min="0"
          max="1000"
          step="1"
          defaultValue="0"
          data-gallery-scrubber
          aria-label="Posisi galeri"
          aria-valuetext="Awal galeri"
        />
      </div>
      <div className={styles.galleryNavigation} data-hero-detail>
        <button onClick={() => step(-1)} aria-label="Foto sebelumnya">
          ←
        </button>
        <span>DRAG TO EXPLORE</span>
        <button onClick={() => step(1)} aria-label="Foto berikutnya">
          →
        </button>
      </div>
    </>
  );
}
