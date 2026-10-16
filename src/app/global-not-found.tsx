import type { Metadata } from 'next';
import '@fontsource/cormorant-garamond/latin-300.css';
import '@fontsource/dm-sans/latin-400.css';
import '@/styles/globals.css';
import NotFound from './(site)/not-found';

// Multiple root layouts need an explicit global 404 to retain Estara's page.
export const metadata: Metadata = {
  title: 'Halaman tidak ditemukan — Estara',
  robots: { index: false, follow: false },
};

export default function GlobalNotFound() {
  return (
    <html lang="id">
      <body>
        <NotFound />
      </body>
    </html>
  );
}
