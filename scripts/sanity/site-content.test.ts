import assert from 'node:assert/strict';
import test from 'node:test';
import { mapAbout, mapSettings, mapCta, safeHttps } from '../../src/sanity/content/site-mappers';
import { siteMetadata } from '../../src/sanity/content/metadata';
import { fallbackSiteContent } from '../../src/modules/about/content/fallback';

const image = { asset: { _ref: 'image-0123456789abcdef-1200x1800-jpg' }, alt: 'Foto wisuda' };
const settings = mapSettings({
  siteName: 'Estara',
  instagramUrl: 'https://www.instagram.com/estaragraduation/',
  whatsappNumber: '628123456789',
  whatsappMessage: 'Halo & terima kasih? #wisuda',
});
const review = (id: string, isSample?: boolean) => ({
  _id: id,
  reviewerName: id,
  quote: 'Ulasan contoh',
  photo: image,
  isActive: true,
  isSample,
});
const campus = (id: string) => ({
  _id: id,
  name: id,
  slug: { current: id },
  logo: { ...image, alt: '', crop: { left: 0.9, right: 0.1 } },
  isActive: true,
});

test('central contact URLs encode messages and reject executable or credential-bearing destinations', () => {
  assert.equal(
    new URL(settings.whatsappUrl).searchParams.get('text'),
    'Halo & terima kasih? #wisuda',
  );
  for (const url of [
    'javascript:alert(1)',
    'data:text/html,a',
    'http://bad.test',
    'https://user:password@example.com',
    '//bad.test',
  ]) {
    assert.equal(safeHttps(url), '');
    assert.equal(mapCta({ label: 'Klik', destination: 'custom', customUrl: url }, settings), null);
  }
  assert.equal(mapSettings({ whatsappNumber: '+62 123' }).whatsappUrl, '');
  assert.equal(
    mapCta({ label: 'Hubungi', destination: 'whatsapp' }, settings)?.href,
    settings.whatsappUrl,
  );
  assert.equal(
    mapCta({ label: 'Foto', destination: 'instagram' }, settings)?.href,
    settings.instagramUrl,
  );
  assert.equal(
    mapCta(
      { label: 'Foto', destination: 'custom', customUrl: 'https://example.com/path?a=1' },
      settings,
    )?.href,
    'https://example.com/path?a=1',
  );
});

test('testimonials keep editor ordering and sample flags; inactive, broken and duplicate references disappear', () => {
  const raw = {
    testimonials: {
      items: [
        review('b', true),
        null,
        review('a', false),
        review('b', false),
        review('unknown'),
        { ...review('hidden'), isActive: false },
      ],
    },
  };
  const items = mapAbout(raw, settings).testimonials;
  assert.deepEqual(
    items.map((i) => [i.id, i.isSample]),
    [
      ['b', true],
      ['a', false],
      ['unknown', true],
    ],
  );
  assert.equal(
    mapAbout({ testimonials: { enabled: false, items: raw.testimonials.items } }, settings)
      .testimonials.length,
    0,
  );
  assert.equal(
    mapAbout({ testimonials: { items: [review('only')] } }, settings).testimonials.length,
    1,
  );
  assert.equal(
    mapAbout(
      { testimonials: { items: Array.from({ length: 20 }, (_, i) => review(`r-${i}`)) } },
      settings,
    ).testimonials.length,
    6,
  );
});

test('campuses are bounded, ordered, rendered whole with name alt fallback and hidden when empty', () => {
  const result = mapAbout(
    {
      campuses: {
        items: [
          campus('b'),
          null,
          campus('a'),
          campus('b'),
          { ...campus('hidden'), isActive: false },
          { _id: 'no-logo', name: 'No logo' },
        ],
      },
    },
    settings,
  ).campuses!;
  assert.deepEqual(
    result.items.map((c) => c.id),
    ['b', 'a'],
  );
  assert.equal(result.items[0].logo.alt, 'b');
  assert.equal(new URL(result.items[0].logo.src).searchParams.has('rect'), false);
  assert.equal(mapAbout({ campuses: { items: [] } }, settings).campuses, null);
  assert.equal(
    mapAbout(
      { campuses: { items: Array.from({ length: 20 }, (_, i) => campus(`c-${i}`)) } },
      settings,
    ).campuses?.items.length,
    12,
  );
});

test('optional About sections and bounded text arrays tolerate partial drafts without injecting demo content', () => {
  const empty = mapAbout(null, settings);
  assert.equal(empty.banner, null);
  assert.equal(empty.moments, null);
  assert.equal(empty.closing, null);
  assert.deepEqual(empty.stories, []);
  assert.deepEqual(empty.intro.words, []);
  const items = Array.from({ length: 12 }, (_, i) => ({ _key: `key-${i}`, text: 'x'.repeat(50) }));
  const mapped = mapAbout(
    {
      intro: { rotatingWords: items },
      ribbon: { images: items.map((i) => ({ ...image, _key: i._key })) },
      storySections: items.map((i) => ({ ...i, title: 'Cerita', body: 'Isi', image })),
      manifesto: { enabled: false, title: 'Hidden' },
      closing: {
        titleLines: items,
        body: 'Isi',
        cta: { label: 'Kontak', destination: 'whatsapp' },
      },
    },
    settings,
  );
  assert.equal(mapped.intro.words.length, 4);
  assert.equal(mapped.intro.words[0].text.length, 16);
  assert.equal(mapped.ribbon.length, 8);
  assert.equal(mapped.stories.length, 4);
  assert.equal(mapped.manifesto, null);
  assert.equal(mapped.closing?.lines.length, 2);
  assert.equal(mapped.closing?.cta?.href, settings.whatsappUrl);
});

test('SEO uses CMS metadata while staging remains noindex and local fallback retains approved sample content', () => {
  const metadata = siteMetadata(
    mapSettings({
      siteName: 'Nama baru',
      seo: { title: 'Judul baru', description: 'Deskripsi baru', shareImage: image },
    }),
  );
  assert.equal(metadata.title, 'Judul baru');
  assert.equal(metadata.description, 'Deskripsi baru');
  assert.deepEqual(metadata.robots, { index: false, follow: false });
  assert.ok(JSON.stringify(metadata.openGraph).includes('cdn.sanity.io'));
  assert.ok(JSON.stringify(metadata.twitter).includes('summary_large_image'));
  assert.equal(fallbackSiteContent.about.testimonials.length, 3);
  assert.ok(fallbackSiteContent.about.testimonials.every((t) => t.isSample));
  assert.ok(fallbackSiteContent.about.ribbon.every((p) => p.src.startsWith('/images/demo/')));
});
