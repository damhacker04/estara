import type { AboutContent, Cta, SiteSettings, TextItem } from '@/modules/about/types';
import { mapPhoto, validAlbumId } from './mappers';
import { object, text, list } from './values';

export function safeHttps(value: unknown) {
  if (typeof value !== 'string' || value.length > 2048) return '';
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : '';
  } catch {
    return '';
  }
}

export function mapCta(
  value: unknown,
  settings: Pick<SiteSettings, 'instagramUrl' | 'whatsappUrl'>,
): Cta | null {
  const cta = object(value);
  const label = text(cta.label, 40);
  const href =
    cta.destination === 'instagram'
      ? settings.instagramUrl
      : cta.destination === 'whatsapp'
        ? settings.whatsappUrl
        : cta.destination === 'custom'
          ? safeHttps(cta.customUrl)
          : '';
  return label && href ? { label, href } : null;
}

export function mapSettings(value: unknown): SiteSettings {
  const raw = object(value);
  const phone = text(raw.whatsappNumber, 30);
  const settings = {
    instagramUrl: safeHttps(raw.instagramUrl),
    whatsappUrl: /^[1-9]\d{7,14}$/.test(phone)
      ? `https://wa.me/${phone}?text=${encodeURIComponent(text(raw.whatsappMessage, 300))}`
      : '',
  };
  const footer = object(raw.footer);
  const seo = object(raw.seo);
  return {
    ...settings,
    source: 'sanity',
    name: text(raw.siteName, 40) || 'Estara',
    instagramHandle: text(raw.instagramHandle, 50),
    footer: { invitation: text(footer.invitation, 160), cta: mapCta(footer.cta, settings) },
    seo: {
      title: text(seo.title, 70) || 'Estara — A chapter worth remembering',
      description: text(seo.description, 200),
      shareImage: mapPhoto(seo.shareImage, 'share', 1200),
    },
  };
}

function keyed(value: unknown, max: number, field = '_key') {
  const seen = new Set<string>();
  return list(value, max).flatMap((entry) => {
    const item = object(entry),
      id = text(item[field], 128);
    if (!validAlbumId(id) || seen.has(id)) return [];
    seen.add(id);
    return [{ item, id }];
  });
}
function textItems(value: unknown, max: number, length: number): TextItem[] {
  return keyed(value, max).flatMap(({ item, id }) => {
    const content = text(item.text, length);
    return content ? [{ id, text: content }] : [];
  });
}

export function mapAbout(value: unknown, settings: SiteSettings): AboutContent {
  const raw = object(value);
  const intro = object(raw.intro),
    ribbon = object(raw.ribbon),
    manifesto = object(raw.manifesto);
  const banner = object(raw.storyBanner),
    moments = object(raw.moments),
    closing = object(raw.closing);
  const reviews = object(raw.testimonials),
    campuses = object(raw.campuses);
  const bannerImage = mapPhoto(banner.image, 'banner', 1920);
  const first = mapPhoto(moments.backgroundFirst, 'first', 1920);
  const second = mapPhoto(moments.backgroundSecond, 'second', 1920);
  const bannerLines = textItems(banner.lines, 5, 16),
    closingLines = textItems(closing.titleLines, 2, 40);
  const campusItems = keyed(campuses.items, 12, '_id').flatMap(({ item, id }) => {
    const name = text(item.name, 120);
    // Logos are rendered whole; crop/hotspot must never cut off the institution's mark.
    const logo = mapPhoto(
      { asset: object(item.logo).asset, alt: text(object(item.logo).alt, 160) || name },
      id,
      480,
    );
    return item.isActive !== false && logo && name
      ? [{ id, name, logo, slug: text(object(item.slug).current, 96) }]
      : [];
  });
  return {
    source: 'sanity',
    intro: { prefix: text(intro.prefix, 30), words: textItems(intro.rotatingWords, 4, 16) },
    ribbon:
      ribbon.enabled === false
        ? []
        : keyed(ribbon.images, 8).flatMap(({ item, id }) => {
            const image = mapPhoto(item, id, 960);
            return image ? [image] : [];
          }),
    manifesto:
      manifesto.enabled !== false && (manifesto.title || manifesto.body)
        ? { title: text(manifesto.title, 80), body: text(manifesto.body, 650) }
        : null,
    banner:
      banner.enabled !== false && bannerImage && bannerLines.length
        ? { image: bannerImage, lines: bannerLines }
        : null,
    stories: keyed(raw.storySections, 4).flatMap(({ item, id }) => {
      const image = mapPhoto(item.image, id, 1600);
      return image ? [{ id, title: text(item.title, 70), body: text(item.body, 650), image }] : [];
    }),
    moments:
      moments.enabled !== false && first && second
        ? {
            first,
            second,
            title: text(moments.title, 60),
            body: text(moments.body, 600),
            items: textItems(moments.items, 6, 50),
          }
        : null,
    testimonials:
      reviews.enabled === false
        ? []
        : keyed(reviews.items, 6, '_id').flatMap(({ item, id }) => {
            const photo = mapPhoto(item.photo, id, 960),
              name = text(item.reviewerName, 60),
              quote = text(item.quote, 450);
            return item.isActive !== false && photo && name && quote
              ? [{ id, name, quote, photo, isSample: item.isSample !== false }]
              : [];
          }),
    closing:
      closing.enabled !== false && closingLines.length
        ? { lines: closingLines, body: text(closing.body, 500), cta: mapCta(closing.cta, settings) }
        : null,
    campuses:
      campuses.enabled !== false && campusItems.length
        ? {
            title: text(campuses.title, 80),
            subtitle: text(campuses.subtitle, 160),
            items: campusItems,
          }
        : null,
  };
}
