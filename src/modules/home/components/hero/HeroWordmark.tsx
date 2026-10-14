import type { CSSProperties } from 'react';
import styles from './Hero.module.css';

// Contiguous windows onto the supplied artwork preserve its lettering, ligature and star.
const pieces = [
  { x: 118, width: 119, className: styles.letterE },
  { x: 237, width: 99, className: styles.letterS },
  { x: 336, width: 172, className: styles.letterTa },
  { x: 508, width: 186, className: styles.letterRa },
];
export function HeroWordmark() {
  return (
    <h1 className={styles.wordmark} aria-label="Estara — Graduation Photography">
      {pieces.map((piece) => (
        <span
          key={piece.x}
          data-wordmark
          className={piece.className}
          aria-hidden="true"
          style={{ '--piece-ratio': piece.width / 145 } as CSSProperties}
        >
          <svg viewBox={`${piece.x} 338 ${piece.width} 145`} focusable="false" aria-hidden="true">
            <image href="/brand/estara-original.jpg" width="805" height="836" />
          </svg>
        </span>
      ))}
    </h1>
  );
}
