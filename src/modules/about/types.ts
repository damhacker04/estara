import type { AlbumPhoto } from '@/modules/home/types';

export type ContentPhoto = AlbumPhoto;
export interface TextItem {
  id: string;
  text: string;
}
export interface Cta {
  label: string;
  href: string;
}
export interface Testimonial {
  id: string;
  name: string;
  quote: string;
  photo: ContentPhoto;
  isSample: boolean;
}
export interface Campus {
  id: string;
  slug: string;
  name: string;
  logo: ContentPhoto;
}
export interface SiteSettings {
  source: 'sanity' | 'local';
  name: string;
  instagramUrl: string;
  instagramHandle: string;
  whatsappUrl: string;
  footer: { invitation: string; cta: Cta | null };
  seo: { title: string; description: string; shareImage: ContentPhoto | null };
}
export interface AboutContent {
  source: 'sanity' | 'local';
  intro: { prefix: string; words: TextItem[] };
  ribbon: ContentPhoto[];
  manifesto: { title: string; body: string } | null;
  banner: { image: ContentPhoto; lines: TextItem[] } | null;
  stories: { id: string; title: string; body: string; image: ContentPhoto }[];
  moments: {
    first: ContentPhoto;
    second: ContentPhoto;
    title: string;
    body: string;
    items: TextItem[];
  } | null;
  testimonials: Testimonial[];
  closing: { lines: TextItem[]; body: string; cta: Cta | null } | null;
  campuses: { title: string; subtitle: string; items: Campus[] } | null;
}
export interface SiteContent {
  settings: SiteSettings;
  about: AboutContent;
  preview?: { reviewId?: string; notices: string[] };
}
