import type { Metadata } from 'next';
import type { SiteSettings } from '@/modules/about/types';

export function siteMetadata(settings: SiteSettings): Metadata {
  const image = settings.seo.shareImage;
  const images = [
    { url: image?.src || '/images/demo/portrait.jpg', alt: image?.alt || settings.name },
  ];
  return {
    title: settings.seo.title,
    description: settings.seo.description,
    // Staging remains excluded from indexing, including published perspective.
    robots: { index: false, follow: false },
    openGraph: {
      type: 'website',
      locale: 'id_ID',
      siteName: settings.name,
      title: settings.seo.title,
      description: settings.seo.description,
      images,
    },
    twitter: {
      card: 'summary_large_image',
      title: settings.seo.title,
      description: settings.seo.description,
      images,
    },
  };
}
