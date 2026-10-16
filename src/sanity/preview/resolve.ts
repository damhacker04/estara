import { defineLocations, type PresentationPluginOptions } from 'sanity/presentation';

export const resolve: PresentationPluginOptions['resolve'] = {
  mainDocuments: [{ route: '/preview', filter: '_type == "homePage" && _id == "homePage"' }],
  locations: {
    aboutPage: defineLocations({
      locations: [{ title: 'Tentang Estara', href: '/preview#tentang' }],
    }),
    siteSettings: defineLocations({
      locations: [
        { title: 'Kontak dan footer', href: '/preview#contact' },
        { title: 'SEO halaman utama', href: '/preview' },
      ],
    }),
    testimonial: defineLocations({
      select: { id: '_id', name: 'reviewerName' },
      resolve: (doc) => ({
        locations: [
          {
            title: doc?.name || 'Preview testimoni',
            href: `/preview?review=${encodeURIComponent(String(doc?.id || '').replace(/^drafts\./, ''))}#testimoni`,
          },
        ],
      }),
    }),
    campus: defineLocations({
      select: { id: '_id', name: 'name' },
      resolve: (doc) => ({
        locations: [
          {
            title: doc?.name || 'Preview kampus',
            href: `/preview?campus=${encodeURIComponent(String(doc?.id || '').replace(/^drafts\./, ''))}#kampus`,
          },
        ],
      }),
    }),
    homePage: defineLocations({ locations: [{ title: 'Galeri Beranda', href: '/preview' }] }),
    album: defineLocations({
      select: { title: 'title', id: '_id' },
      resolve: (doc) => ({
        locations: [
          {
            title: doc?.title || 'Album',
            href: `/preview?album=${encodeURIComponent(String(doc?.id || '').replace(/^drafts\./, ''))}`,
          },
        ],
      }),
    }),
  },
};
