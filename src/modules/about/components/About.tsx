'use client';

import Link from 'next/link';
import { Fragment, useId, useRef, type MouseEvent } from 'react';
import { ContentImage } from '@/modules/home/components/ContentImage';
import { scrollToSection } from '@/shared/motion/scrollToSection';
import { useHomeExperience } from '@/modules/home/components/HomeExperience';
import { useAboutMotion } from '../motion/useAboutMotion';
import { useSiteContent } from './SiteContentProvider';
import type { ContentPhoto } from '../types';
import { AboutCampuses } from './AboutCampuses';
import { AboutStories } from './AboutStories';
import styles from './About.module.css';
import { useEditor, useEdit, itemPath } from '@/sanity/preview/EditorProvider';

function AboutPhoto({
  photo,
  sizes = '(max-width: 600px) 100vw, 50vw',
  decorative = false,
}: {
  photo: ContentPhoto;
  sizes?: string;
  decorative?: boolean;
}) {
  return (
    <ContentImage
      src={photo.src}
      alt={decorative ? '' : photo.alt}
      fill
      sizes={sizes}
      style={{ objectPosition: photo.position }}
    />
  );
}

function AboutBrand({ name }: { name: string }) {
  const filterId = useId();
  return (
    <svg viewBox="118 338 576 145" role="img" aria-label={name}>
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

function Collage({ photos, isSanity }: { photos: ContentPhoto[]; isSanity: boolean }) {
  const edit = useEdit('aboutPage', 'aboutPage', isSanity);
  return (
    <div className={styles.collage} aria-label="Galeri portrait wisuda">
      <div className={styles.ribbonTrack} data-single={photos.length === 1}>
        {[0, 1].map((copy) => (
          <div
            className={styles.ribbonGroup}
            key={copy}
            aria-hidden={copy === 1 ? true : undefined}
          >
            {photos.map((photo) => (
              <div
                className={styles.collageCard}
                key={photo.id}
                {...(copy === 0 ? edit(itemPath('ribbon.images', photo.id)) : {})}
              >
                <AboutPhoto
                  photo={photo}
                  decorative={copy === 1}
                  sizes="(max-width: 600px) 56vw, 23vw"
                />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function About() {
  const {
    content: { about, settings },
  } = useSiteContent();
  const scope = useRef<HTMLElement>(null);
  const { quiet } = useEditor();
  const edit = useEdit('aboutPage', 'aboutPage', about.source === 'sanity');
  const editSettings = useEdit('siteSettings', 'siteSettings', settings.source === 'sanity');
  const { started } = useHomeExperience();
  // Detached keyed text blocks let SplitText clean up without restoring stale CMS text.
  const key = (value: unknown) => JSON.stringify([quiet, value]);
  useAboutMotion(
    scope,
    started && !quiet,
    key({ about: { ...about, testimonials: undefined }, settings }),
  );
  const goHome = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    scrollToSection('index');
  };
  return (
    <section
      ref={scope}
      id="about"
      tabIndex={-1}
      className={styles.page}
      data-quiet={quiet || undefined}
      aria-label="Tentang Estara"
      inert={!started}
    >
      <a href="#tentang" className={styles.skip}>
        Lewati ke cerita Estara
      </a>
      <div className={styles.editorial}>
        <section id="tentang" tabIndex={-1} aria-label="Tentang Estara">
          <div className={styles.titleBlock} data-about-title key={key(about.intro)}>
            <h2
              className={styles.title}
              aria-label={`${about.intro.prefix} ${about.intro.words[0]?.text || ''}`}
            >
              <span className={styles.titleMask} aria-hidden="true">
                <span data-title-line {...edit('intro.prefix')}>
                  {about.intro.prefix}
                </span>
              </span>
              <span className={styles.wordMask} aria-hidden="true" data-title-line>
                {about.intro.words.map((word) => (
                  <span
                    key={word.id}
                    data-changing-word
                    className={styles.changingWord}
                    {...edit(`${itemPath('intro.rotatingWords', word.id)}.text`)}
                  >
                    {Array.from(word.text).map((letter, index) => (
                      <span key={index}>{letter}</span>
                    ))}
                  </span>
                ))}
              </span>
            </h2>
          </div>
          {about.ribbon.length > 0 && (
            <Collage photos={about.ribbon} isSanity={about.source === 'sanity'} />
          )}
          {about.manifesto && (
            <div className={styles.manifesto} key={key(about.manifesto)}>
              <h2 data-reveal {...edit('manifesto.title')}>
                {about.manifesto.title}
              </h2>
              <p data-text-reveal {...edit('manifesto.body')}>
                {about.manifesto.body}
              </p>
            </div>
          )}
          {about.banner && (
            <div className={styles.storyBanner} key={key(about.banner)}>
              <div className={styles.bannerPhoto} data-banner-photo {...edit('storyBanner.image')}>
                <AboutPhoto photo={about.banner.image} sizes="100vw" />
              </div>
              <h2 data-banner-title>
                {about.banner.lines.map((line) => (
                  <span key={line.id} {...edit(`${itemPath('storyBanner.lines', line.id)}.text`)}>
                    {line.text}
                  </span>
                ))}
              </h2>
            </div>
          )}
        </section>
        {about.stories.length > 0 && (
          <section id="cerita" tabIndex={-1} className={styles.profiles} aria-label="Cerita Estara">
            {about.stories.map((story) => (
              <article className={styles.storyRow} key={key(story)}>
                <div
                  className={styles.storyPhoto}
                  {...edit(`${itemPath('storySections', story.id)}.image`)}
                >
                  <div className={styles.photoReveal} data-photo-reveal>
                    <div className={styles.photoInner} data-photo-drift>
                      <AboutPhoto photo={story.image} />
                    </div>
                  </div>
                </div>
                <div className={styles.storyCopy}>
                  <h2 data-reveal {...edit(`${itemPath('storySections', story.id)}.title`)}>
                    {story.title}
                  </h2>
                  <p data-text-reveal {...edit(`${itemPath('storySections', story.id)}.body`)}>
                    {story.body}
                  </p>
                </div>
              </article>
            ))}
          </section>
        )}
        {about.moments && (
          <section
            id="pengalaman"
            tabIndex={-1}
            className={styles.crossSection}
            data-cross-section
            aria-label="Pengalaman bersama Estara"
            key={key(about.moments)}
          >
            <div className={styles.crossBackdrop}>
              <div className={styles.crossWindow}>
                <div className={styles.photoReveal} data-photo-reveal data-cross-reveal>
                  <div
                    className={styles.crossImage}
                    data-cross-first
                    {...edit('moments.backgroundFirst')}
                  >
                    <AboutPhoto photo={about.moments.first} sizes={quiet ? '50vw' : '100vw'} />
                  </div>
                  <div
                    className={styles.crossImage}
                    data-cross-second
                    {...edit('moments.backgroundSecond')}
                  >
                    <AboutPhoto photo={about.moments.second} sizes={quiet ? '50vw' : '100vw'} />
                  </div>
                </div>
              </div>
            </div>
            <div className={styles.scalingPanel}>
              <div className={styles.scalingPaper} data-scaling-paper />
              <div className={styles.scalingCopy}>
                <p data-text-reveal {...edit('moments.body')}>
                  {about.moments.body}
                </p>
                <h2 data-reveal {...edit('moments.title')}>
                  {about.moments.title}
                </h2>
                <ul data-reveal>
                  {about.moments.items.map((item) => (
                    <li key={item.id} {...edit(`${itemPath('moments.items', item.id)}.text`)}>
                      {item.text}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        )}
        <div className={styles.overlayer}>
          {about.testimonials.length > 0 && <AboutStories items={about.testimonials} />}
          {about.closing && (
            <section
              className={`${styles.manifesto} ${styles.closingStatement}`}
              aria-label="Kenangan untuk dibawa pulang"
              key={key(about.closing)}
            >
              <h2 data-reveal>
                {about.closing.lines.map((line, i) => (
                  <Fragment key={line.id}>
                    {i > 0 && <br />}
                    <span {...edit(`${itemPath('closing.titleLines', line.id)}.text`)}>
                      {line.text}
                    </span>
                  </Fragment>
                ))}
              </h2>
              <p data-text-reveal {...edit('closing.body')}>
                {about.closing.body}
              </p>
              {about.closing.cta && (
                <a
                  className={styles.cta}
                  {...edit('closing.cta')}
                  href={about.closing.cta.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {about.closing.cta.label} ↗
                </a>
              )}
            </section>
          )}
          {about.campuses && <AboutCampuses content={about.campuses} key={key(about.campuses)} />}
        </div>
      </div>
      <footer id="contact" tabIndex={-1} className={styles.footer} key={key(settings)}>
        <div className={styles.footerInner}>
          <div className={styles.footerTop}>
            <div className={styles.footerInvitation}>
              <h2 {...editSettings('footer.invitation')}>{settings.footer.invitation}</h2>
              {settings.footer.cta && (
                <a
                  className={styles.cta}
                  {...editSettings('footer.cta')}
                  href={settings.footer.cta.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {settings.footer.cta.label} ↗
                </a>
              )}
            </div>
            <div className={styles.footerBrand}>
              <AboutBrand name={settings.name} />
            </div>
            <div className={styles.footerLinks}>
              <Link href="#index" onClick={goHome}>
                Index
              </Link>
              <a
                href="#tentang"
                onClick={(event) => {
                  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                  event.preventDefault();
                  scrollToSection('tentang');
                }}
              >
                About
              </a>
              {settings.footer.cta && (
                <a href={settings.footer.cta.href} target="_blank" rel="noopener noreferrer">
                  Contact ↗
                </a>
              )}
            </div>
            <div className={styles.footerSocial}>
              {settings.instagramUrl && (
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  {...editSettings('instagramUrl')}
                >
                  Instagram ↗
                </a>
              )}
              {settings.whatsappUrl && (
                <a
                  href={settings.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  {...editSettings('whatsappNumber')}
                >
                  WhatsApp ↗
                </a>
              )}
            </div>
          </div>
          <div className={styles.footerBottom}>
            <p>
              © {new Date().getFullYear()} {settings.name}
            </p>
          </div>
        </div>
      </footer>
    </section>
  );
}
