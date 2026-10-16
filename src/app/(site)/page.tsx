import { SitePage, getSiteMetadata } from '@/modules/home/components/SitePage';

// Public entry points never derive content perspective from the browser's draft cookie.
export async function generateMetadata() {
  return getSiteMetadata(false);
}

export default function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ album?: string; review?: string; campus?: string }>;
}) {
  return <SitePage searchParams={searchParams} />;
}
