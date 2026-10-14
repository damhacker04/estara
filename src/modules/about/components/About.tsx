'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useId, useRef, type MouseEvent } from 'react';
import { site } from '@/config/site';
import { heroPhotos } from '@/modules/home/content/hero.content';
import { usePageNavigation } from '@/shared/motion/usePageNavigation';
import { useAboutMotion } from '../motion/useAboutMotion';
import { MobileNavigation } from '@/modules/home/components/navigation/MobileNavigation';
import heroStyles from '@/modules/home/components/hero/Hero.module.css';
import { AboutStories } from './AboutStories';
import styles from './About.module.css';

export function AboutPhoto({
  src,
  alt,
  sizes = '(max-width: 600px) 100vw, 50vw',
  priority = false,
}: {
  src: string;
  alt: string;
  sizes?: string;
  priority?: boolean;
}) {
  return <Image src={src} alt={alt} fill sizes={sizes} priority={priority} />;
}

export function AboutBrand() {
  const filterId = useId();
  return (
    <svg viewBox="118 338 576 145" role="img" aria-label="Estara">
      <defs>
        <filter id={filterId} colorInterpolationFilters="sRGB">
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -0.2126 -0.7152 -0.0722 0 1"
          />
        </filter>
      </defs>
      <image
        href="/brand/estara-original.jpg"
        width="805"
        height="836"
        filter={`url(#${filterId})`}
      />
    </svg>
  );
}

function Collage({ closing = false }: { closing?: boolean }) {
  const photos = closing
    ? [heroPhotos[3], heroPhotos[0], heroPhotos[4], heroPhotos[2], heroPhotos[1]]
    : [heroPhotos[2], heroPhotos[3], heroPhotos[1], heroPhotos[0], heroPhotos[4]];
  return (
    <div
      className={styles.collage}
      data-collage
      aria-label={closing ? 'Cerita yang terus hidup' : 'Momen kelulusan'}
    >
      {photos.map((photo, index) => (
        <div
          className={styles.collageCard}
          key={photo.id}
          data-collage-card
          data-speed={[8, -5, 3, 12, -8][index]}
        >
          <div className={styles.photoReveal} data-photo-reveal>
            <div className={styles.photoInner} data-photo-drift>
              <AboutPhoto
                src={photo.src}
                alt={photo.alt}
                sizes="(max-width: 600px) 80vw, 40vw"
                priority={!closing && index < 3}
              />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function About() {
  const scope = useRef<HTMLElement>(null);
  const navigate = usePageNavigation(scope);
  useAboutMotion(scope);
  const goHome = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate('/');
  };
  const scrollTo = (id: string) => {
    const target = document.getElementById(id);
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'instant'
        : 'smooth',
    });
  };
  return (
    <main ref={scope} id="main" className={styles.page}>
      <a href="#tentang" className={styles.skip}>
        Lewati ke cerita Estara
      </a>
      <header className={styles.header} data-about-header>
        <nav className={`${heroStyles.nav} ${styles.desktopNav}`} aria-label="Navigasi utama">
          <Link href="/" onClick={goHome}>
            INDEX
          </Link>
          <span aria-hidden="true">/</span>
          <a
            href="#tentang"
            aria-current="page"
            onClick={(event) => {
              event.preventDefault();
              scrollTo('tentang');
            }}
          >
            ( ABOUT )
          </a>
          <span aria-hidden="true">/</span>
          <button onClick={() => scrollTo('contact')}>CONTACT</button>
        </nav>
        <MobileNavigation
          onNavigate={(destination) =>
            destination === 'index'
              ? navigate('/')
              : scrollTo(destination === 'about' ? 'tentang' : 'contact')
          }
        />
      </header>
      <div className={styles.editorial}>
        <section id="tentang" tabIndex={-1} aria-label="Tentang Estara">
          <div className={styles.titleBlock} data-about-title>
            <h1 className={styles.title} aria-label="Crafted with love">
              <span className={styles.titleMask} aria-hidden="true">
                <span data-title-line>Crafted With</span>
              </span>
              <span className={styles.wordMask} aria-hidden="true" data-title-line>
                {['Love', 'Feeling', 'Authenticity'].map((word) => (
                  <span key={word} data-changing-word className={styles.changingWord}>
                    {Array.from(word).map((letter, index) => (
                      <span key={index}>{letter}</span>
                    ))}
                  </span>
                ))}
              </span>
            </h1>
          </div>
          <Collage />
          <div className={styles.manifesto}>
            <h2 data-reveal>A chapter worth remembering.</h2>
            <p data-text-reveal>
              Hari wisuda bukan hanya tentang toga. Ada perjalanan panjang, senyum lega, dan
              orang-orang yang selalu ada. Estara hadir untuk mengabadikan cerita itu dengan cara
              yang personal dan hangat. Kami ingin setiap foto membawa kembali rasa bahagia hari
              itu, bahkan ketika kamu membuka lembaran hidup yang baru.
            </p>
          </div>
          <div className={styles.storyBanner}>
            <div className={styles.bannerPhoto} data-banner-photo>
              <AboutPhoto
                src="/images/demo/couple.jpg"
                alt="Dua wisudawan merayakan perjalanan bersama"
                sizes="100vw"
              />
            </div>
            <h2 data-banner-title>
              <span>A</span>
              <span>Journey</span>
              <span>Woven</span>
              <span>in</span>
              <span>Memories</span>
            </h2>
          </div>
        </section>
        <section id="cerita" tabIndex={-1} className={styles.profiles} aria-label="Cerita Estara">
          <article className={styles.storyRow}>
            <div className={styles.storyPhoto}>
              <div className={styles.photoReveal} data-photo-reveal>
                <div className={styles.photoInner} data-photo-drift>
                  <AboutPhoto
                    src="/images/demo/portrait.jpg"
                    alt="Wisudawati berdiri di halaman kampus"
                  />
                </div>
              </div>
            </div>
            <div className={styles.storyCopy}>
              <h2 data-reveal>Tentang perjalananmu</h2>
              <p data-text-reveal>
                Setiap orang sampai di hari wisuda dengan cerita yang berbeda. Ada perjuangan yang
                sunyi, persahabatan yang tumbuh, dan mimpi yang pelan-pelan menjadi nyata. Itulah
                yang ingin kami simpan. Bukan hanya bagaimana hari itu terlihat, tetapi juga
                bagaimana rasanya menjadi dirimu saat itu.
              </p>
            </div>
          </article>
          <article className={styles.storyRow}>
            <div className={styles.storyPhoto}>
              <div className={styles.photoReveal} data-photo-reveal>
                <div className={styles.photoInner} data-photo-drift>
                  <AboutPhoto src="/images/demo/smile.jpg" alt="Senyum spontan pada hari wisuda" />
                </div>
              </div>
            </div>
            <div className={styles.storyCopy}>
              <h2 data-reveal>Ruang untuk menjadi dirimu</h2>
              <p data-text-reveal>
                Kami menyukai foto yang terasa dekat: ekspresi yang lepas, gerakan kecil, dan tawa
                di sela-sela momen. Keindahan yang tidak perlu dipaksakan. Dengan arahan yang
                sederhana dan suasana yang hangat, kami ingin sesi foto menjadi bagian menyenangkan
                dari hari wisudamu.
              </p>
            </div>
          </article>
        </section>
        <section
          id="pengalaman"
          tabIndex={-1}
          className={styles.crossSection}
          data-cross-section
          aria-label="Pengalaman bersama Estara"
        >
          <div className={styles.crossBackdrop}>
            <div className={styles.crossWindow}>
              <div className={styles.photoReveal} data-photo-reveal data-cross-reveal>
                <div className={styles.crossImage} data-cross-first>
                  <AboutPhoto
                    src="/images/demo/smile.jpg"
                    alt="Detail potret kelulusan dalam hitam putih"
                    sizes="100vw"
                  />
                </div>
                <div className={styles.crossImage} data-cross-second>
                  <AboutPhoto
                    src="/images/demo/together.jpg"
                    alt="Kebersamaan para sahabat setelah wisuda"
                    sizes="100vw"
                  />
                </div>
              </div>
            </div>
          </div>
          <div className={styles.scalingPanel}>
            <div className={styles.scalingPaper} data-scaling-paper />
            <div className={styles.scalingCopy}>
              <p data-text-reveal>
                Estara mengabadikan hari wisuda dengan perhatian pada cerita di baliknya. Dari
                potret diri hingga kebersamaan dengan orang-orang terdekat, setiap momen punya arti.
                Personal, hangat, dan penuh cerita—sebuah kenangan yang tetap terasa dekat, ke mana
                pun langkahmu berikutnya.
              </p>
              <h2 data-reveal>Momen yang berarti</h2>
              <ul data-reveal>
                <li>Dirimu dan pencapaianmu</li>
                <li>Sahabat seperjalanan</li>
                <li>Orang-orang terdekat</li>
                <li>Tawa di sela perayaan</li>
                <li>Awal sebuah babak baru</li>
              </ul>
            </div>
          </div>
        </section>
        <div className={styles.overlayer}>
          <AboutStories />
          <section
            className={`${styles.manifesto} ${styles.closingStatement}`}
            aria-label="Kenangan untuk dibawa pulang"
          >
            <h2 data-reveal>
              Untuk hari ini.
              <br />
              Untuk nanti.
            </h2>
            <p data-text-reveal>
              Suatu hari, foto-foto ini akan membawamu kembali. Ke pelukan yang hangat, ke tawa yang
              lepas, dan ke rasa bangga yang sulit dijelaskan. Mari simpan cerita wisudamu dengan
              cara yang terasa seperti dirimu.
            </p>
            <a
              className={styles.cta}
              href={site.instagram}
              target="_blank"
              rel="noopener noreferrer"
            >
              Ceritakan harimu ↗
            </a>
          </section>
          <Collage closing />
        </div>
      </div>
      <footer id="contact" tabIndex={-1} className={styles.footer}>
        <div className={styles.footerInner}>
          <div className={styles.footerTop}>
            <div className={styles.footerInvitation}>
              <h2>
                Momenmu layak
                <br />
                untuk dikenang.
                <br />
                Mari ceritakan
                <br />
                hari wisudamu.
              </h2>
              <a
                className={styles.cta}
                href={site.instagram}
                target="_blank"
                rel="noopener noreferrer"
              >
                Hubungi Estara ↗
              </a>
            </div>
            <div className={styles.footerBrand}>
              <AboutBrand />
            </div>
            <div className={styles.footerLinks}>
              <Link href="/" onClick={goHome}>
                Index
              </Link>
              <a
                href="#tentang"
                onClick={(e) => {
                  e.preventDefault();
                  scrollTo('tentang');
                }}
              >
                About
              </a>
              <a href={site.instagram} target="_blank" rel="noopener noreferrer">
                Contact ↗
              </a>
            </div>
            <div className={styles.footerSocial}>
              <a href={site.instagram} target="_blank" rel="noopener noreferrer">
                Instagram ↗
              </a>
            </div>
          </div>
          <div className={styles.footerBottom}>
            <p>© {new Date().getFullYear()} Estara</p>
          </div>
        </div>
      </footer>
    </main>
  );
}
