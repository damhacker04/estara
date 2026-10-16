import { About } from '@/modules/about/components/About';
import { Hero } from '@/modules/home/components/hero/Hero';
import { previewState } from '@/sanity/preview/server';
import { getHomeContent, getSiteContent, getSettings } from '@/sanity/content/server';
import { SiteContentProvider } from '@/modules/about/components/SiteContentProvider';
import { mapAbout, mapSettings } from '@/sanity/content/site-mappers';
import { siteMetadata } from '@/sanity/content/metadata';
import { validAlbumId } from '@/sanity/content/mappers';
import { EditorProvider } from '@/sanity/preview/EditorProvider';
import { previewSelection } from '@/sanity/preview/selection';

export async function generateMetadata() {
  const { drafts } = await previewState();
  return siteMetadata(await getSettings(drafts).catch(() => mapSettings(null)));
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ album?: string; review?: string; campus?: string }>;
}) {
  const { enabled: preview, drafts } = await previewState();
  const params = await searchParams;
  const selection = previewSelection(preview, params);
  const requestedAlbum =
    typeof params.album === 'string' && validAlbumId(params.album) ? params.album : null;
  const { content, previewError } = await getHomeContent(drafts)
    .then((content) => ({ content, previewError: '' }))
    .catch(() => ({
      content: { source: 'sanity' as const, cards: [] },
      previewError: 'Preview belum dapat dimuat. Periksa konfigurasi token dan koneksi.',
    }));
  const site = await getSiteContent(drafts, selection)
    .then((content) => ({ content, error: '' }))
    .catch(() => {
      const settings = mapSettings(null);
      return {
        content: { settings, about: mapAbout(null, settings) },
        error: 'Preview About dan pengaturan belum dapat dimuat.',
      };
    });
  return (
    <main id="main">
      <EditorProvider enabled={preview}>
        <SiteContentProvider
          initial={site.content}
          preview={preview}
          selection={selection}
          initialError={site.error}
        >
          <Hero
            initialContent={content}
            preview={preview}
            previewDrafts={drafts}
            requestedAlbum={requestedAlbum}
            previewError={previewError}
          />
          <About />
        </SiteContentProvider>
      </EditorProvider>
    </main>
  );
}
