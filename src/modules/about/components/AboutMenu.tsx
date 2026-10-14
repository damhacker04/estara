'use client';

import { useEffect, useRef, useState } from 'react';
import { site } from '@/config/site';
import styles from './About.module.css';

type Destination = 'index' | 'about' | 'contact';
export function AboutMenu({ onNavigate }: { onNavigate: (destination: Destination) => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const pending = useRef<Destination | null>(null);
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);
  const close = (destination?: Destination) => {
    pending.current = destination ?? null;
    setClosing(true);
  };
  return (
    <>
      <button
        className={styles.menuToggle}
        aria-label="Buka menu"
        aria-expanded={open}
        aria-controls="about-menu"
        onClick={() => {
          setOpen(true);
          dialog.current?.showModal();
        }}
      >
        <span>Menu</span>
        <i aria-hidden="true">
          <b />
          <b />
          <b />
        </i>
      </button>
      <dialog
        id="about-menu"
        ref={dialog}
        className={styles.menuPanel}
        data-closing={closing}
        aria-label="Menu Estara"
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
        onAnimationEnd={(e) => {
          if (e.target !== e.currentTarget || !closing) return;
          dialog.current?.close();
          setOpen(false);
          setClosing(false);
          if (pending.current) onNavigate(pending.current);
          pending.current = null;
        }}
      >
        <button className={styles.menuClose} onClick={() => close()} aria-label="Tutup menu">
          close
        </button>
        <nav aria-label="Navigasi utama">
          <button onClick={() => close('index')}>Index</button>
          <button onClick={() => close('about')} aria-current="page">
            About
          </button>
          <button onClick={() => close('contact')}>Contact</button>
        </nav>
        <a href={site.instagram} target="_blank" rel="noopener noreferrer">
          {site.instagramHandle} ↗
        </a>
        <p>Estara Graduation Photography</p>
      </dialog>
    </>
  );
}
