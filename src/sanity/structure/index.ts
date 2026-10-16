import type { StructureResolver } from 'sanity/structure';

export const singletonTypes: readonly string[] = ['siteSettings', 'homePage', 'aboutPage'];

export const structure: StructureResolver = (S) =>
  S.list()
    .title('Konten Estara')
    .items([
      S.listItem().singleton('siteSettings').title('Pengaturan Website'),
      S.listItem().singleton('homePage').title('Beranda'),
      S.listItem().singleton('aboutPage').title('Tentang Estara'),
      S.divider(),
      S.documentTypeListItem('album').title('Album'),
      S.documentTypeListItem('testimonial').title('Testimoni'),
      S.documentTypeListItem('campus').title('Kampus'),
    ]);
