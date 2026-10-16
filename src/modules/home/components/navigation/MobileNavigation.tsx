'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { useSiteContent } from '@/modules/about/components/SiteContentProvider';
import styles from './MobileNavigation.module.css';
import { useEditor } from '@/sanity/preview/EditorProvider';

export type MobileDestination = 'index' | 'about' | 'contact';

export function MobileNavigation({
  onNavigate,
  onSound,
}: {
  onNavigate: (destination: MobileDestination) => void;
  onSound?: () => void;
}) {
  const {
    content: { settings },
  } = useSiteContent();
  const ref = useRef<HTMLDialogElement>(null);
  const pending = useRef<MobileDestination | null>(null);
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const id = useId();
  const { quiet } = useEditor();

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  useEffect(() => {
    const dialog = ref.current!;
    const desktop = window.matchMedia('(min-width: 601px)');
    const reset = () => {
      if (!desktop.matches) return;
      pending.current = null;
      dialog.close();
      setOpen(false);
      setClosing(false);
    };
    desktop.addEventListener('change', reset);
    return () => {
      desktop.removeEventListener('change', reset);
      dialog.close();
    };
  }, []);

  const close = (destination?: MobileDestination) => {
    if (closing) return;
    // Quiet preview disables CSS animations, so there is no animationend to await.
    if (quiet) {
      ref.current?.close();
      setOpen(false);
      setClosing(false);
      pending.current = null;
      if (destination) requestAnimationFrame(() => onNavigate(destination));
      return;
    }
    onSound?.();
    pending.current = destination ?? null;
    setClosing(true);
  };

  return (
    <div className={styles.root}>
      <button
        className={styles.toggle}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => {
          onSound?.();
          setOpen(true);
          ref.current?.showModal();
        }}
      >
        menu
      </button>
      <dialog
        ref={ref}
        id={id}
        className={styles.panel}
        data-closing={closing}
        aria-label="Menu Estara"
        onCancel={(event) => {
          event.preventDefault();
          event.stopPropagation();
          close();
        }}
        onAnimationEnd={(event) => {
          if (event.target !== event.currentTarget || !closing) return;
          ref.current?.close();
          setOpen(false);
          setClosing(false);
          const destination = pending.current;
          pending.current = null;
          if (destination) requestAnimationFrame(() => onNavigate(destination));
        }}
      >
        <button className={styles.toggle} onClick={() => close()}>
          close
        </button>
        <nav className={styles.links} aria-label="Navigasi mobile">
          {(['index', 'about', 'contact'] as const).map((destination) => (
            <button key={destination} onClick={() => close(destination)}>
              {destination.toUpperCase()}
            </button>
          ))}
        </nav>
        <footer className={styles.footer}>
          <p>{settings.name} Graduation Photography</p>
          {settings.instagramUrl && (
            <a href={settings.instagramUrl} target="_blank" rel="noopener noreferrer">
              {settings.instagramHandle || 'Instagram'} ↗
            </a>
          )}
          <p>
            © {new Date().getFullYear()} {settings.name}. All rights reserved.
          </p>
        </footer>
      </dialog>
    </div>
  );
}
