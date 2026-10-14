import styles from './Hero.module.css';

export function HeroWordmark() {
  return (
    <h1 className={styles.wordmark} aria-label="Estara — Graduation Photography">
      <span data-wordmark className={styles.letterE} aria-hidden="true">
        E
      </span>
      <span data-wordmark className={styles.letterS} aria-hidden="true">
        (S)
      </span>
      <span data-wordmark className={styles.letterT} aria-hidden="true">
        T
      </span>
      <span data-wordmark className={styles.letterAra} aria-hidden="true">
        ARA
      </span>
    </h1>
  );
}
