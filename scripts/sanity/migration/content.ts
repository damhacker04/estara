import { site } from '../../../src/config/site';
import { heroPhotos, type HeroPhoto } from '../../../src/modules/home/content/hero.content';
import { moments } from '../../../src/modules/about/content/about.content';
import { campuses } from '../../../src/modules/about/content/campuses.content';

export type ContentDocument = { _id: string; _type: string; [key: string]: unknown };
export type AssetIds = Record<string, string>;
export const migrationTarget = { projectId: 'f8vgb7ax', dataset: 'staging' } as const;
export const assetPaths = [
  ...new Set([...heroPhotos.map((p) => p.src), ...campuses.map((c) => c.logo)]),
];
const sampleCaption = 'Foto ilustrasi, bukan karya Estara. Digunakan untuk contoh tampilan.';
const textItems = (values: string[]) =>
  values.map((text, i) => ({ _key: `text-${i + 1}`, _type: 'textItem', text }));

// Reference published IDs even while both documents are drafts. Studio will
// strengthen these references when publishing after their targets are published.
export const draftReference = (id: string, type: string) => ({
  _key: id,
  _type: 'reference',
  _ref: id,
  _weak: true,
  _strengthenOnPublish: { type },
});

export function buildDocuments(assets: AssetIds): ContentDocument[] {
  const asset = (path: string) => {
    if (!assets[path]) throw new Error(`Missing asset: ${path}`);
    return { _type: 'reference', _ref: assets[path] };
  };
  const photo = (item: HeroPhoto, alt = item.alt) => ({
    _type: 'contentImage',
    asset: asset(item.src),
    alt,
    credit: item.credit,
    sourceUrl: item.creditUrl,
    caption: sampleCaption,
  });
  const image = (path: string, alt: string) => {
    const item = heroPhotos.find((p) => p.src === path);
    if (!item) throw new Error(`Missing source credits: ${path}`);
    return photo(item, alt);
  };
  const albumIds = heroPhotos.map((p) => `album-${p.id}`);
  const testimonialIds = [
    'testimonial-nadia-putri',
    'testimonial-alya-maharani',
    'testimonial-raka-pratama',
  ];
  const category: Record<string, string> = {
    PERSONAL: 'Personal',
    PORTRAITS: 'Personal',
    FRIENDSHIP: 'Friendship',
    TOGETHER: 'Together',
    'LITTLE MOMENTS': 'Little Moments',
    CELEBRATION: 'Celebration',
  };
  const documents: ContentDocument[] = [
    ...campuses.map((c) => ({
      _id: `drafts.campus-${c.id}`,
      _type: 'campus',
      name: c.name,
      shortName: c.label,
      slug: { _type: 'slug', current: c.id },
      isActive: true,
      logo: {
        _type: 'logoImage',
        asset: asset(c.logo),
        alt: c.name,
        credit: 'Logo disediakan pengguna',
        caption: 'Almamater; bukan klaim kerja sama resmi institusi.',
      },
    })),
    ...heroPhotos.map((p, i) => {
      const ordered = [p, ...heroPhotos.filter((other) => other.id !== p.id)];
      const unique = ordered.filter(
        (item, index) => ordered.findIndex((other) => other.src === item.src) === index,
      );
      const [x, y] = (p.position || '50% 50%')
        .split(' ')
        .map((value) => Number.parseFloat(value) / 100);
      return {
        _id: `drafts.${albumIds[i]}`,
        _type: 'album',
        title: p.title,
        slug: { _type: 'slug', current: p.id },
        description:
          'Merayakan perjalanan, senyum lega, dan orang-orang yang membuat hari wisudamu berarti.',
        category: category[p.category],
        isActive: true,
        coverImage: {
          ...photo(p),
          hotspot: { _type: 'sanity.imageHotspot', x, y, width: 0.1, height: 0.1 },
          crop: { _type: 'sanity.imageCrop', top: 0, bottom: 0, left: 0, right: 0 },
        },
        photos: unique.map((item) => ({ _key: item.id, ...photo(item) })),
      };
    }),
    ...moments.map((m, i) => ({
      _id: `drafts.${testimonialIds[i]}`,
      _type: 'testimonial',
      reviewerName: m.title,
      quote: m.text,
      isSample: true,
      isActive: true,
      photo: image(
        m.photo,
        'Foto ilustrasi untuk testimoni contoh; bukan identitas pemberi ulasan.',
      ),
    })),
    {
      _id: 'drafts.siteSettings',
      _type: 'siteSettings',
      siteName: site.name,
      whatsappNumber: site.whatsappNumber,
      whatsappMessage: site.whatsappMessage,
      instagramUrl: site.instagram,
      instagramHandle: site.instagramHandle,
      footer: {
        _type: 'footer',
        invitation: 'Momenmu layak untuk dikenang. Mari ceritakan hari wisudamu.',
        cta: { _type: 'cta', label: 'Hubungi Estara', destination: 'instagram' },
      },
      seo: {
        _type: 'seo',
        title: 'Estara — A chapter worth remembering',
        description:
          'Fotografi wisuda, untuk semua langkah yang membawamu ke sini. Konsep desain Estara.',
      },
    },
    {
      _id: 'drafts.homePage',
      _type: 'homePage',
      featuredAlbums: albumIds.map((id) => draftReference(id, 'album')),
    },
    {
      _id: 'drafts.aboutPage',
      _type: 'aboutPage',
      // Snapshot of editorial copy in About.tsx / AboutCampuses.tsx, 16 October 2026.
      intro: {
        _type: 'aboutIntro',
        prefix: 'Crafted With',
        rotatingWords: textItems(['Love', 'Feeling', 'Authenticity']),
      },
      ribbon: {
        _type: 'aboutRibbon',
        enabled: true,
        images: heroPhotos.slice(0, 5).map((p) => ({ _key: p.id, ...photo(p) })),
      },
      manifesto: {
        _type: 'aboutManifesto',
        enabled: true,
        title: 'A chapter worth remembering.',
        body: 'Hari wisuda bukan hanya tentang toga. Ada perjalanan panjang, senyum lega, dan orang-orang yang selalu ada. Estara hadir untuk mengabadikan cerita itu dengan cara yang personal dan hangat. Kami ingin setiap foto membawa kembali rasa bahagia hari itu, bahkan ketika kamu membuka lembaran hidup yang baru.',
      },
      storyBanner: {
        _type: 'aboutStoryBanner',
        enabled: true,
        image: image('/images/demo/couple.jpg', 'Dua wisudawan merayakan perjalanan bersama'),
        lines: textItems(['A', 'Journey', 'Woven', 'in', 'Memories']),
      },
      storySections: [
        {
          _key: 'perjalananmu',
          _type: 'storySection',
          title: 'Tentang perjalananmu',
          body: 'Setiap orang sampai di hari wisuda dengan cerita yang berbeda. Ada perjuangan yang sunyi, persahabatan yang tumbuh, dan mimpi yang pelan-pelan menjadi nyata. Itulah yang ingin kami simpan. Bukan hanya bagaimana hari itu terlihat, tetapi juga bagaimana rasanya menjadi dirimu saat itu.',
          image: image('/images/demo/portrait.jpg', 'Wisudawati berdiri di halaman kampus'),
        },
        {
          _key: 'menjadi-dirimu',
          _type: 'storySection',
          title: 'Ruang untuk menjadi dirimu',
          body: 'Kami menyukai foto yang terasa dekat: ekspresi yang lepas, gerakan kecil, dan tawa di sela-sela momen. Keindahan yang tidak perlu dipaksakan. Dengan arahan yang sederhana dan suasana yang hangat, kami ingin sesi foto menjadi bagian menyenangkan dari hari wisudamu.',
          image: image('/images/demo/smile.jpg', 'Senyum spontan pada hari wisuda'),
        },
      ],
      moments: {
        _type: 'aboutMoments',
        enabled: true,
        backgroundFirst: image(
          '/images/demo/smile.jpg',
          'Detail potret kelulusan dalam hitam putih',
        ),
        backgroundSecond: image(
          '/images/demo/together.jpg',
          'Kebersamaan para sahabat setelah wisuda',
        ),
        body: 'Estara mengabadikan hari wisuda dengan perhatian pada cerita di baliknya. Dari potret diri hingga kebersamaan dengan orang-orang terdekat, setiap momen punya arti. Personal, hangat, dan penuh cerita—sebuah kenangan yang tetap terasa dekat, ke mana pun langkahmu berikutnya.',
        title: 'Momen yang berarti',
        items: textItems([
          'Dirimu dan pencapaianmu',
          'Sahabat seperjalanan',
          'Orang-orang terdekat',
          'Tawa di sela perayaan',
          'Awal sebuah babak baru',
        ]),
      },
      testimonials: {
        _type: 'aboutTestimonials',
        enabled: true,
        items: testimonialIds.map((id) => draftReference(id, 'testimonial')),
      },
      closing: {
        _type: 'aboutClosing',
        enabled: true,
        titleLines: textItems(['Untuk hari ini.', 'Untuk nanti.']),
        body: 'Suatu hari, foto-foto ini akan membawamu kembali. Ke pelukan yang hangat, ke tawa yang lepas, dan ke rasa bangga yang sulit dijelaskan. Mari simpan cerita wisudamu dengan cara yang terasa seperti dirimu.',
        cta: { _type: 'cta', label: 'Ceritakan harimu', destination: 'instagram' },
      },
      campuses: {
        _type: 'aboutCampuses',
        enabled: true,
        title: 'Cerita dari berbagai kampus',
        subtitle: 'Beragam almamater, satu momen yang berarti.',
        items: campuses.map((c) => draftReference(`campus-${c.id}`, 'campus')),
      },
    },
  ];
  return documents;
}
