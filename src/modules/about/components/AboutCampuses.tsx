import Image from 'next/image';
import { campuses } from '../content/campuses.content';
import styles from './AboutCampuses.module.css';

export function AboutCampuses() {
  return (
    <section id="kampus" className={styles.campuses} aria-labelledby="campuses-title">
      <h2 id="campuses-title" className={styles.title} data-reveal>
        Cerita dari berbagai kampus
      </h2>
      <p className={styles.subtitle} data-text-reveal>
        Beragam almamater, satu momen yang berarti.
      </p>
      <div className={styles.window} data-campus-reveal>
        <div className={styles.track}>
          {[0, 1].map((copy) => (
            <ul key={copy} className={styles.logos} aria-hidden={copy === 1 ? true : undefined}>
              {campuses.map((campus) => (
                <li key={campus.id} className={styles.campus}>
                  <div className={styles.logo} data-campus={campus.id}>
                    <Image
                      src={campus.logo}
                      alt={copy === 0 ? campus.name : ''}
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
