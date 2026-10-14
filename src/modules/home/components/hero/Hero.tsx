'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import { site } from '@/config/site';
import { Dialog } from '@/shared/ui/Dialog';
import { useReducedMotion } from '@/shared/motion/useReducedMotion';
import { Intro } from '../intro/Intro';
import { Album, type AlbumSelection } from '../album/Album';
import { useSound } from '../../motion/useSound';
import type { GalleryMode } from '../../motion/hero.motion-config';
import { useHeroEntrance } from '../../motion/useHeroEntrance';
import { HeroWordmark } from './HeroWordmark';
import { HeroGallery } from './HeroGallery';
import styles from './Hero.module.css';

type Panel = 'about' | 'contact' | null;

export function Hero() {
  const scope = useRef<HTMLElement>(null);
  const [mode, setMode] = useState<GalleryMode>('ribbon');
  const [paused, setPaused] = useState(false);
  const [panel, setPanel] = useState<Panel>(null);
  const [selection, setSelection] = useState<AlbumSelection | null>(null);
  const [started, setStarted] = useState(false);
  const [entrance, setEntrance] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const sound = useSound();
  const reducedMotion = useReducedMotion();
  useHeroEntrance(scope, started, entrance);

  return (
    <>
      {!started && (
        <Intro
          onPrepareSound={(enabled) => {
            sound.setEnabled(enabled);
            setSoundEnabled(enabled);
          }}
          onEnter={() => {
            setStarted(true);
            sound.play('transition');
          }}
        />
      )}
      <section
        ref={scope}
        data-started={started}
        inert={!started || selection !== null}
        className={styles.hero}
        aria-label="Estara graduation photography"
      >
        <a className={styles.skipLink} href="#hero-controls">
          Lewati ke kontrol galeri
        </a>
        <nav className={styles.nav} aria-label="Navigasi utama" data-hero-detail>
          <Link href="/" aria-current="page">
            ( INDEX )
          </Link>
          <span>/</span>
          <button onClick={() => setPanel('about')}>ABOUT</button>
          <span>/</span>
          <button onClick={() => setPanel('contact')}>CONTACT</button>
        </nav>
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
              sound.play();
              setMode((value) => (value === 'ribbon' ? 'wave' : 'ribbon'));
            }}
            aria-pressed={mode === 'wave'}
            disabled={reducedMotion}
          >
            <span className={styles.modeDot} data-active={mode === 'wave'} />
            CHANGE ANIMATION
          </button>
          <span className="sr-only" role="status">
            Mode galeri: {mode === 'ribbon' ? 'lensa cembung' : 'lensa cekung'}
          </span>
        </div>
        <HeroGallery
          mode={mode}
          paused={paused || panel !== null || selection !== null || !started}
          reducedMotion={reducedMotion}
          onSelect={(photo, element) => {
            const rect = element.getBoundingClientRect();
            sound.play('transition');
            setSelection({
              photo,
              rect: { left: rect.left, top: rect.top, width: rect.width, height: rect.height },
            });
          }}
        />
        <div className={styles.caption} data-hero-detail>
          <p>
            Untuk semua langkah
            <br />
            yang membawamu ke sini.
          </p>
          <span>GRADUATION PHOTOGRAPHY</span>
        </div>
        <div className={styles.motionControl} data-hero-detail>
          <button
            onClick={() => setPaused((value) => !value)}
            aria-label={paused ? 'Putar animasi galeri' : 'Jeda animasi galeri'}
            aria-pressed={paused}
            disabled={reducedMotion}
          >
            {reducedMotion ? 'MOTION REDUCED' : paused ? 'PLAY MOTION' : 'PAUSE MOTION'}
            <span aria-hidden="true">{paused ? '▷' : 'Ⅱ'}</span>
          </button>
        </div>
        <button
          className={styles.soundToggle}
          aria-label={soundEnabled ? 'Matikan suara' : 'Aktifkan suara'}
          aria-pressed={soundEnabled}
          onClick={() => {
            sound.setEnabled(!soundEnabled);
            setSoundEnabled(!soundEnabled);
            sound.play();
          }}
        >
          SOUND {soundEnabled ? 'ON' : 'OFF'}
        </button>
        <div className={styles.tickMarks} aria-hidden="true" data-hero-detail>
          {Array.from({ length: 13 }, (_, i) => (
            <i key={i} data-tick />
          ))}
        </div>
        <span className={styles.previewLabel} data-hero-detail>
          DESIGN STUDY 02 · FOTO ILUSTRASI
        </span>

        <Dialog open={panel !== null} onClose={() => setPanel(null)} titleId="info-title">
          {panel === 'about' ? (
            <div className={styles.info}>
              <p className={styles.eyebrow}>THE ESTARA FEELING</p>
              <h2 id="info-title">
                A chapter worth
                <br />
                <em>remembering.</em>
              </h2>
              <p>
                Hari wisuda adalah tentang perjalananmu. Tentang senyum lega, orang-orang yang
                selalu ada, dan babak baru yang akan dimulai.
              </p>
              <p>Estara mengabadikan momen itu. Personal, hangat, dan penuh cerita.</p>
              <div className={styles.infoNote}>
                Preview desain awal. Foto di galeri adalah ilustrasi dari Unsplash, bukan portofolio
                asli Estara. Kredit tersedia saat foto dibuka.
              </div>
            </div>
          ) : (
            <div className={styles.info}>
              <p className={styles.eyebrow}>YOUR NEXT CHAPTER</p>
              <h2 id="info-title">
                Let’s make it
                <br />
                <em>a memory.</em>
              </h2>
              <p>Ceritakan hari bahagiamu melalui Instagram Estara.</p>
              <a
                className={styles.contactLink}
                href={site.instagram}
                target="_blank"
                rel="noopener noreferrer"
              >
                {site.instagramHandle}
                <span aria-hidden="true">↗</span>
              </a>
              <div className={styles.infoNote}>
                Alur pengajuan jadwal dan dashboard admin sedang direncanakan. Preview ini belum
                menerima booking atau pembayaran.
              </div>
            </div>
          )}
        </Dialog>
      </section>
      {selection && (
        <Album
          selection={selection}
          onSound={() => sound.play('transition')}
          onClose={() => {
            setSelection(null);
            setEntrance((v) => v + 1);
          }}
        />
      )}
    </>
  );
}
