'use client';

import { useEffect, useState } from 'react';
import { useSiteContent } from '@/modules/about/components/SiteContentProvider';
import styles from './BookingLink.module.css';
import { useEdit } from '@/sanity/preview/EditorProvider';

export function BookingLink({ enabled }: { enabled: boolean }) {
  const {
    content: {
      settings: { whatsappUrl, source },
    },
  } = useSiteContent();
  const edit = useEdit('siteSettings', 'siteSettings', source === 'sanity');
  const [pastHero, setPastHero] = useState(false);

  useEffect(() => {
    const hero = document.getElementById('index');
    if (!hero) return;
    const observer = new IntersectionObserver(([entry]) => {
      setPastHero(!entry.isIntersecting && entry.boundingClientRect.bottom <= 0);
    });
    observer.observe(hero);
    return () => observer.disconnect();
  }, []);

  const visible = enabled && pastHero && Boolean(whatsappUrl);

  return (
    <a
      className={styles.booking}
      data-visible={visible}
      inert={!visible}
      aria-hidden={!visible}
      href={whatsappUrl || undefined}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Booking sekarang melalui WhatsApp (tab baru)"
      {...edit('whatsappNumber')}
    >
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M20.52 3.48A11.9 11.9 0 0 0 12.04 0C5.46 0 .1 5.35.1 11.93c0 2.1.55 4.16 1.6 5.98L0 24l6.25-1.64a11.94 11.94 0 0 0 5.78 1.47h.01C18.62 23.83 24 18.48 24 11.9c0-3.19-1.24-6.18-3.48-8.42ZM12.04 21.8a9.9 9.9 0 0 1-5.05-1.38l-.36-.21-3.71.97.99-3.62-.24-.37a9.87 9.87 0 0 1-1.52-5.26c0-5.47 4.45-9.92 9.93-9.92a9.86 9.86 0 0 1 7.02 2.91A9.85 9.85 0 0 1 22 11.93c0 5.47-4.47 9.87-9.96 9.87Zm5.45-7.4c-.3-.15-1.77-.87-2.04-.97-.28-.1-.48-.15-.68.15-.2.3-.77.97-.94 1.17-.18.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.18-.3-.02-.46.13-.61.14-.13.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.38-.03-.53-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.49s1.07 2.89 1.22 3.09c.15.2 2.1 3.2 5.08 4.48.71.31 1.27.49 1.71.62.72.23 1.38.2 1.9.12.58-.09 1.78-.73 2.03-1.43.25-.7.25-1.3.18-1.43-.08-.12-.28-.2-.58-.35Z" />
      </svg>
      <span>Booking sekarang</span>
    </a>
  );
}
