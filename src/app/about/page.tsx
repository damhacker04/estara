import type { Metadata } from 'next';
import { About } from '@/modules/about/components/About';

export const metadata: Metadata = {
  title: 'About — Estara',
  description: 'Mengenal Estara. Fotografi wisuda yang personal, hangat, dan penuh cerita.',
};

export default function AboutPage() {
  return <About />;
}
