import { About } from '@/modules/about/components/About';
import { Hero } from '@/modules/home/components/hero/Hero';

export default function HomePage() {
  return (
    <main id="main">
      <Hero />
      <About />
    </main>
  );
}
