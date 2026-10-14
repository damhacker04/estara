import type { Metadata } from 'next';
import '@fontsource/cormorant-garamond/latin-300.css';
import '@fontsource/cormorant-garamond/latin-500.css';
import '@fontsource/dm-sans/latin-400.css';
import '@fontsource/dm-sans/latin-500.css';
import '@fontsource/dm-sans/latin-600.css';
import '@fontsource/dm-sans/latin-700.css';
import '@fontsource/dm-sans/latin-800.css';
import '@/styles/globals.css';

export const metadata: Metadata = {
  title: 'Estara — A chapter worth remembering',
  description:
    'Fotografi wisuda, untuk semua langkah yang membawamu ke sini. Konsep desain Estara.',
  icons: { icon: '/brand/favicon.svg' },
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
