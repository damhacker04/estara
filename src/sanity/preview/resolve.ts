import { defineLocations, type PresentationPluginOptions } from 'sanity/presentation';

export const resolve: PresentationPluginOptions['resolve'] = {
  mainDocuments: [{ route: '/', filter: '_type == "homePage" && _id == "homePage"' }],
  locations: {
    aboutPage: defineLocations({ locations: [{ title: 'Tentang Estara', href: '/#tentang' }] }),
    siteSettings: defineLocations({
      locations: [
        { title: 'Kontak dan footer', href: '/#contact' },
        { title: 'SEO halaman utama', href: '/' },
      ],
    }),
    testimonial: defineLocations({
      locations: [{ title: 'Testimoni pilihan', href: '/#testimoni' }],
    }),
    campus: defineLocations({ locations: [{ title: 'Kampus pilihan', href: '/#kampus' }] }),
    homePage: defineLocations({ locations: [{ title: 'Galeri Beranda', href: '/' }] }),
    album: defineLocations({
      select: { title: 'title', id: '_id' },
      resolve: (doc) => ({
        locations: [
          {
            title: doc?.title || 'Album',
            href: `/?album=${encodeURIComponent(String(doc?.id || '').replace(/^drafts\./, ''))}`,
          },
        ],
      }),
    }),
  },
};
