'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { site } from '@/config/site';
import { MobileNavigation } from '@/modules/home/components/navigation/MobileNavigation';
import { heroPhotos } from '@/modules/home/content/hero.content';
import { usePageNavigation } from '@/shared/motion/usePageNavigation';
import { aboutSections, moments } from '../content/about.content';
import { useAboutMotion } from '../motion/useAboutMotion';
import styles from './About.module.css';

function Photo({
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

function Brand() {
  return (
    <svg viewBox="118 338 576 145" role="img" aria-label="Estara">
      <image href="/brand/estara-original.jpg" width="805" height="836" />
    </svg>
  );
}

export function About() {
  const scope = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [moment, setMoment] = useState(0);
  const navigate = usePageNavigation(scope);
  useAboutMotion(scope);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      let current = 0;
      aboutSections.forEach((section, index) => {
        const top = document.getElementById(section.id)?.getBoundingClientRect().top;
        if (top !== undefined && top <= window.innerHeight * 0.4) current = index;
      });
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const goToSection = (index: number) => {
    const section = document.getElementById(aboutSections[index].id);
    section?.focus({ preventScroll: true });
    section?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'instant'
        : 'smooth',
    });
  };
  const goHome = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate('/');
  };

  return (
    <main ref={scope} id="main" className={styles.page}>
      <a href="#tentang" className={styles.skip}>
        Lewati ke cerita Estara
      </a>
      <header className={styles.header} data-about-header>
        <Link
          href="/"
          className={styles.brand}
          onClick={goHome}
          aria-label="Estara — kembali ke Index"
        >
          <Brand />
        </Link>
        <nav aria-label="Navigasi utama" className={styles.desktopNav}>
          <Link href="/" onClick={goHome}>
            INDEX
          </Link>
          <span>/</span>
          <a href="#tentang" aria-current="page">
            ( ABOUT )
          </a>
          <span>/</span>
          <a
            href="#contact"
            onClick={(event) => {
              event.preventDefault();
              goToSection(3);
            }}
          >
            CONTACT
          </a>
        </nav>
        <MobileNavigation
          onNavigate={(destination) => {
            if (destination === 'index') navigate('/');
            else goToSection(destination === 'about' ? 0 : 3);
          }}
        />
      </header>

      <section id="tentang" tabIndex={-1} className={styles.opening} aria-label="Tentang Estara">
        <div className={styles.titleBlock} data-about-title>
          <p className={styles.eyebrow} data-title-line>
            ESTARA / GRADUATION PHOTOGRAPHY
          </p>
          <h1 className={styles.title}>
            <span className="sr-only">Made of memories.</span>
            <span className={styles.titleMask} aria-hidden="true">
              <span data-title-line>Made of</span>
            </span>
            <span className={styles.wordMask} aria-hidden="true" data-title-line>
              {['memories.', 'moments.', 'meaning.'].map((word) => (
                <span key={word} data-changing-word className={styles.changingWord}>
                  {Array.from(word).map((letter, index) => (
                    <span key={index}>{letter}</span>
                  ))}
                </span>
              ))}
            </span>
          </h1>
          <p className={styles.introNote} data-title-line>
            Setiap perjalanan punya cerita.
            <br />
            Yang ini, milikmu.
          </p>
        </div>

        <div className={styles.collage} aria-label="Momen kelulusan">
          <div className={styles.collageLeft} data-collage-card>
            <div className={styles.photoInner} data-parallax="6">
              <Photo
                src="/images/demo/smile.jpg"
                alt="Senyum wisudawati dalam toga"
                sizes="(max-width: 600px) 45vw, 26vw"
                priority
              />
            </div>
          </div>
          <div className={styles.collageRight} data-collage-card>
            <div className={styles.photoInner} data-parallax="-5">
              <Photo
                src="/images/demo/couple.jpg"
                alt="Momen bersama setelah wisuda"
                sizes="(max-width: 600px) 55vw, 35vw"
                priority
              />
            </div>
          </div>
          <div className={styles.collageFront} data-collage-card>
            <div className={styles.photoInner} data-parallax="3">
              <Photo
                src="/images/demo/friends.jpg"
                alt="Sahabat merayakan hari kelulusan"
                sizes="(max-width: 600px) 65vw, 36vw"
                priority
              />
            </div>
          </div>
          <span className={styles.collageCaption}>THE DAYS WE WILL KEEP / ESTARA</span>
        </div>

        <div className={styles.manifesto}>
          <h2 data-reveal>A chapter worth remembering.</h2>
          <p data-reveal>
            Hari wisuda bukan hanya tentang toga. Ada perjalanan panjang, senyum lega, dan
            orang-orang yang selalu ada. Estara hadir untuk mengabadikan cerita itu—personal,
            hangat, dan dekat dengan dirimu.
          </p>
          <span className={styles.smallStar} aria-hidden="true" data-reveal>
            ✳
          </span>
        </div>
      </section>

      <section id="cerita" tabIndex={-1} aria-label="Cerita kami">
        <div className={styles.storyBanner}>
          <div className={styles.bannerPhoto} data-parallax="7">
            <Photo
              src="/images/demo/together.jpg"
              alt="Empat sahabat mengenang perjalanan kuliah bersama"
              sizes="100vw"
            />
          </div>
          <h2 data-reveal>
            A journey.
            <br />A moment.
            <br />
            <em>Yours.</em>
          </h2>
          <span className={styles.bannerLabel}>THE ESTARA FEELING</span>
        </div>
        <article className={styles.storyRow}>
          <div className={styles.storyPhoto} data-reveal>
            <div className={styles.photoInner} data-parallax="4">
              <Photo src="/images/demo/portrait.jpg" alt="Wisudawati berdiri di halaman kampus" />
            </div>
          </div>
          <div className={styles.storyCopy}>
            <p className={styles.eyebrow} data-reveal>
              01 / CERITA DI BALIK FOTO
            </p>
            <h2 data-reveal>
              Tentang kamu.
              <br />
              Tentang perjalananmu.
            </h2>
            <p data-reveal>
              Setiap orang sampai di hari wisuda dengan cerita yang berbeda. Ada perjuangan yang
              sunyi, persahabatan yang tumbuh, dan mimpi yang pelan-pelan menjadi nyata.
            </p>
            <p data-reveal>
              Itulah yang ingin kami simpan. Bukan hanya bagaimana hari itu terlihat, tetapi juga
              bagaimana rasanya menjadi dirimu saat itu.
            </p>
          </div>
        </article>
        <article className={`${styles.storyRow} ${styles.reverse}`}>
          <div className={styles.storyPhoto} data-reveal>
            <div className={styles.photoInner} data-parallax="4">
              <Photo src="/images/demo/smile.jpg" alt="Senyum spontan dalam momen wisuda" />
            </div>
          </div>
          <div className={styles.storyCopy}>
            <p className={styles.eyebrow} data-reveal>
              02 / CARA KAMI MELIHAT
            </p>
            <h2 data-reveal>
              Ruang untuk
              <br />
              menjadi dirimu.
            </h2>
            <p data-reveal>
              Kami menyukai foto yang terasa dekat: ekspresi yang lepas, gerakan kecil, dan tawa di
              sela-sela momen. Keindahan yang tidak perlu dipaksakan.
            </p>
            <p data-reveal>
              Dengan arahan yang sederhana dan suasana yang hangat, kami ingin sesi foto menjadi
              bagian menyenangkan dari hari wisudamu.
            </p>
          </div>
        </article>
      </section>

      <section
        id="pengalaman"
        tabIndex={-1}
        className={styles.experience}
        aria-label="Pengalaman bersama Estara"
      >
        <div className={styles.experienceIntro}>
          <p className={styles.eyebrow} data-reveal>
            BERSAMA ESTARA
          </p>
          <h2 data-reveal>
            Satu hari.
            <br />
            <em>Begitu banyak arti.</em>
          </h2>
          <p data-reveal>Dirimu, sahabatmu, dan semua yang membuat perjalanan ini berarti.</p>
        </div>
        <div className={styles.scalingSection} data-scaling-section>
          <div className={styles.scalingPhoto} data-scaling-image>
            <div className={styles.photoInner} data-parallax="4">
              <Photo
                src="/images/demo/together.jpg"
                alt="Kebersamaan para sahabat pada hari kelulusan"
                sizes="100vw"
              />
            </div>
          </div>
        </div>
        <div
          className={styles.moments}
          aria-roledescription="carousel"
          aria-label="Cerita hari wisuda"
        >
          <div key={moment} className={styles.momentSlide}>
            <div className={styles.momentPhoto}>
              <Photo
                src={moments[moment].photo}
                alt={moments[moment].alt}
                sizes="(max-width: 600px) 65vw, 30vw"
              />
            </div>
            <div className={styles.momentCopy} aria-live="polite" aria-atomic="true">
              <p className={styles.eyebrow}>{moments[moment].label}</p>
              <h3>{moments[moment].title}</h3>
              <p>{moments[moment].text}</p>
            </div>
          </div>
          <div className={styles.slideControls}>
            <button
              aria-label="Cerita sebelumnya"
              onClick={() => setMoment((value) => (value + moments.length - 1) % moments.length)}
            >
              ←
            </button>
            <span>{String(moment + 1).padStart(2, '0')} / 03</span>
            <button
              aria-label="Cerita berikutnya"
              onClick={() => setMoment((value) => (value + 1) % moments.length)}
            >
              →
            </button>
          </div>
        </div>
      </section>

      <footer id="contact" tabIndex={-1} className={styles.footer}>
        <div className={styles.footerTop}>
          <div>
            <p className={styles.eyebrow} data-reveal>
              YOUR NEXT CHAPTER
            </p>
            <h2 data-reveal>
              Mari ceritakan
              <br />
              <em>hari wisudamu.</em>
            </h2>
            <a
              className={styles.cta}
              href={site.instagram}
              target="_blank"
              rel="noopener noreferrer"
            >
              Mulai cerita bersama Estara <span aria-hidden="true">↗</span>
            </a>
          </div>
          <div className={styles.footerLinks}>
            <Link href="/" onClick={goHome}>
              Index
            </Link>
            <a
              href="#tentang"
              onClick={(event) => {
                event.preventDefault();
                goToSection(0);
              }}
            >
              About
            </a>
            <a href={site.instagram} target="_blank" rel="noopener noreferrer">
              Instagram ↗
            </a>
          </div>
        </div>
        <div className={styles.footerBrand} data-reveal>
          <Brand />
        </div>
        <div className={styles.footerBottom}>
          <p>© {new Date().getFullYear()} Estara</p>
          <p>GRADUATION PHOTOGRAPHY</p>
          <details className={styles.credits}>
            <summary>Foto ilustrasi / kredit</summary>
            <p>
              Foto pada preview ini adalah ilustrasi dari Unsplash, bukan portofolio asli atau foto
              tim Estara.
            </p>
            {heroPhotos.slice(0, 5).map((photo) => (
              <a key={photo.id} href={photo.creditUrl} target="_blank" rel="noopener noreferrer">
                {photo.credit} ↗
              </a>
            ))}
          </details>
        </div>
      </footer>
      <nav className={styles.chapterNav} aria-label="Bagian halaman About">
        <button
          aria-label="Bagian sebelumnya"
          disabled={active === 0}
          onClick={() => goToSection(active - 1)}
        >
          ←
        </button>
        <select
          aria-label="Pilih bagian About"
          value={active}
          onChange={(event) => goToSection(Number(event.target.value))}
        >
          {aboutSections.map((section, index) => (
            <option key={section.id} value={index}>
              {section.label}
            </option>
          ))}
        </select>
        <button
          aria-label="Bagian berikutnya"
          disabled={active === aboutSections.length - 1}
          onClick={() => goToSection(active + 1)}
        >
          →
        </button>
      </nav>
    </main>
  );
}
