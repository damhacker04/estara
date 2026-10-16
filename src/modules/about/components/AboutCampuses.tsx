import { ContentImage } from '@/modules/home/components/ContentImage';
import type { AboutContent } from '../types';
import type { CSSProperties } from 'react';
import styles from './AboutCampuses.module.css';

export function AboutCampuses({ content }: { content: NonNullable<AboutContent['campuses']> }) {
  const campuses = content.items;
  return (
    <section
      id="kampus"
      tabIndex={-1}
      className={styles.campuses}
      aria-labelledby="campuses-title"
      style={{ '--campus-count': campuses.length } as CSSProperties}
      data-single={campuses.length === 1}
    >
      <h2 id="campuses-title" className={styles.title} data-reveal>
        {content.title}
      </h2>
      <p className={styles.subtitle} data-text-reveal>
        {content.subtitle}
      </p>
      <div className={styles.window} data-campus-reveal>
        <div className={styles.track}>
          {[0, 1].map((copy) => (
            <ul key={copy} className={styles.logos} aria-hidden={copy === 1 ? true : undefined}>
              {campuses.map((campus) => (
                <li key={campus.id} className={styles.campus}>
                  <div className={styles.logo} data-campus={campus.slug}>
                    <ContentImage
                      src={campus.logo.src}
                      alt={copy === 0 ? campus.logo.alt : ''}
                      fill
                      sizes="(max-width: 600px) 40vw, 190px"
                    />
                  </div>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}
