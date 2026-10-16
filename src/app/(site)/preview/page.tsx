import { redirect } from 'next/navigation';
import { SitePage, getSiteMetadata } from '@/modules/home/components/SitePage';
import { previewState } from '@/sanity/preview/server';

export async function generateMetadata() {
  const { drafts } = await previewState(true);
  return getSiteMetadata(drafts);
}

export default async function PreviewPage({
  searchParams,
}: {
  searchParams: Promise<{ album?: string; review?: string; campus?: string }>;
}) {
  const { enabled, drafts } = await previewState(true);
  if (!enabled) redirect('/');
  return <SitePage searchParams={searchParams} preview drafts={drafts} />;
}
