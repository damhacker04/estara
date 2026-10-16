'use client';

import { VisualEditing } from 'next-sanity/visual-editing/client-component';
import styles from './PreviewTools.module.css';
import { useEditor, useEdit } from './EditorProvider';
import { useSiteContent } from '@/modules/about/components/SiteContentProvider';

const sections = [
  ['index', 'Beranda'],
  ['tentang', 'Pembuka'],
  ['cerita', 'Cerita'],
  ['pengalaman', 'Momen'],
  ['testimoni', 'Testimoni'],
  ['kampus', 'Kampus'],
  ['contact', 'Kontak & footer'],
] as const;
const noReload = () => false as const;

export function PreviewTools({
  error,
  drafts,
  notice,
}: {
  error?: string;
  drafts: boolean;
  notice?: string;
}) {
  const { quiet, setQuiet } = useEditor();
  const {
    content: { settings, about, preview },
  } = useSiteContent();
  const edit = useEdit('siteSettings', 'siteSettings', settings.source === 'sanity');
  const editAbout = useEdit('aboutPage', 'aboutPage', about.source === 'sanity');
  return (
    <>
      <div className={styles.toolbar} aria-label="Kontrol preview pengelola">
        <span role="status">{error || `Preview ${drafts ? 'draft' : 'published'} · staging`}</span>
        <button aria-pressed={quiet} onClick={() => setQuiet(!quiet)}>
          {quiet ? 'Mode tenang aktif' : 'Animasi normal aktif'}
        </button>
        {notice && <p role="status">{notice}</p>}
        {preview?.notices.map((notice) => (
          <p key={notice} role="status">
            {notice}
          </p>
        ))}
        <details>
          <summary>Bagian & SEO</summary>
          <nav aria-label="Bagian preview">
            {sections.map(([id, title]) => (
              <a key={id} href={`/#${id}`}>
                {title}
              </a>
            ))}
          </nav>
          <p>
            {quiet
              ? 'Aktifkan Edit di Studio, lalu klik teks atau gambar.'
              : 'Aktifkan mode tenang untuk klik mengedit.'}
          </p>
          {quiet && (
            <div className={styles.fields}>
              <button {...editAbout('testimonials')}>Pilihan testimoni</button>
              <button {...editAbout('campuses')}>Pilihan kampus</button>
              <button {...editAbout('ribbon')}>Foto pembuka</button>
              <button {...editAbout('moments')}>Pengaturan momen</button>
              <button {...edit('siteName')}>Nama situs</button>
              <button {...edit('whatsappMessage')}>Pesan WhatsApp</button>
            </div>
          )}
          <p {...edit('seo.title')}>{settings.seo.title}</p>
          <p {...edit('seo.description')}>{settings.seo.description}</p>
          <button {...edit('seo.shareImage')}>Gambar berbagi SEO</button>
        </details>
        <form action="/api/draft-mode/disable" method="post">
          <button>Keluar preview</button>
        </form>
      </div>
      <VisualEditing refresh={noReload} />
    </>
  );
}
