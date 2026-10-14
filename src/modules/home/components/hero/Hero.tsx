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
import { MobileNavigation } from '../navigation/MobileNavigation';

type Panel = 'about' | 'contact' | null;

export function Hero() {
  const scope = useRef<HTMLElement>(null);
  const [mode, setMode] = useState<GalleryMode>('ribbon');
  const [panel, setPanel] = useState<Panel>(null);
  const [selection, setSelection] = useState<AlbumSelection | null>(null);
  const [started, setStarted] = useState(false);
  const [entrance, setEntrance] = useState(0);
  const [returning, setReturning] = useState(false);
  const sound = useSound();
  const reducedMotion = useReducedMotion();
  useHeroEntrance(scope, started, entrance);

  return (
    <>
      {!started && (
        <Intro
          onPrepareSound={(enabled) => {
            void sound.setEnabled(enabled).then(() => {
              if (enabled) sound.play();
            });
          }}
          onEnter={() => {
            setStarted(true);
          }}
        />
      )}
      <section
        ref={scope}
        data-started={started}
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
          <Link href="/" aria-current="page">
            ( INDEX )
          </Link>
          <span>/</span>
          <button onClick={() => setPanel('about')}>ABOUT</button>
          <span>/</span>
          <button onClick={() => setPanel('contact')}>CONTACT</button>
        </nav>
        <MobileNavigation
          onNavigate={(destination) => {
            if (destination === 'index') setPanel(null);
            else setPanel(destination);
          }}
        />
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
          reducedMotion={reducedMotion}
          onScrollSound={sound.scroll}
          onSelect={(photo, element) => {
            const rect = element.getBoundingClientRect();

            setSelection({
              photo,
              rect: { left: rect.left, top: rect.top, width: rect.width, height: rect.height },
            });
          }}
        />
        <p className={styles.mobileCaption} data-hero-detail>
          Merayakan perjalananmu.
          <br />
          Mengabadikan hari wisuda
          <br />
          yang selalu berarti.
        </p>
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
                asli Estara.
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
          onSound={sound.play}
          onScrollSound={sound.scroll}
          onCloseStart={() => {
            setReturning(true);
            setEntrance((v) => v + 1);
          }}
          onClose={(destination) => {
            setSelection(null);
            setReturning(false);
            if (destination && destination !== 'index') setPanel(destination);
          }}
        />
      )}
    </>
  );
}
