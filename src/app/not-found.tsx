import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="status-page">
      <p>ESTARA / 404</p>
      <h1>Cerita ini belum ada.</h1>
      <Link href="/">Kembali ke beranda ↗</Link>
    </main>
  );
}
