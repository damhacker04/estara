import { createImageUrlBuilder } from '@sanity/image-url';
import { dataset, projectId } from '../env';
import type { AlbumCard, AlbumDetail, AlbumPhoto, HomeContent } from '@/modules/home/types';
import { object, text } from './values';

const builder = createImageUrlBuilder({ projectId, dataset });
const number = (value: unknown, fallback: number) =>
  typeof value === 'number' && Number.isFinite(value) ? value : fallback;
const clamp = (n: number) => Math.max(0, Math.min(1, n));
export const validAlbumId = (value: string) => /^[a-zA-Z0-9_-]{1,128}$/.test(value);

export function mapPhoto(value: unknown, id: string, width: number): AlbumPhoto | null {
  const photo = object(value);
  const ref = text(object(photo.asset)._ref, 200);
  if (!/^image-[a-f0-9]+-\d+x\d+-(jpg|jpeg|png|webp|avif)$/.test(ref)) return null;
  const crop = object(photo.crop);
  const hotspot = object(photo.hotspot);
  const left = clamp(number(crop.left, 0));
  const top = clamp(number(crop.top, 0));
  const right = clamp(number(crop.right, 0));
  const bottom = clamp(number(crop.bottom, 0));
  if (left + right >= 1 || top + bottom >= 1) return null;
  const source = { asset: { _ref: ref }, crop: { left, right, top, bottom } };
  const url = (size: number) =>
    builder.image(source).width(size).fit('max').auto('format').quality(82).url();
  try {
    return {
      id,
      src: url(width),
      zoomSrc: url(2400),
      alt: text(photo.alt, 160) || 'Foto wisuda',
      position: `${clamp((number(hotspot.x, 0.5) - left) / (1 - left - right)) * 100}% ${clamp((number(hotspot.y, 0.5) - top) / (1 - top - bottom)) * 100}%`,
    };
  } catch {
    return null;
  }
}

export function mapHome(value: unknown): HomeContent {
  const raw = object(value).cards;
  const seen = new Set<string>();
  const cards: AlbumCard[] = [];
  for (const entry of (Array.isArray(raw) ? raw : []).slice(0, 12)) {
    const item = object(entry);
    const id = text(item._id, 128);
    const image = mapPhoto(item.coverImage, id, 960);
    if (!validAlbumId(id) || !image || seen.has(id)) continue;
    seen.add(id);
    cards.push({
      ...image,
      title: text(item.title, 70) || 'Album wisuda',
      category: text(item.category, 40),
      source: 'sanity',
      monochrome: id === 'album-little-joys',
    });
  }
  return { cards, source: 'sanity' };
}

export function mapAlbum(value: unknown): AlbumDetail | null {
  if (!value) return null;
  const item = object(value);
  const id = text(item._id, 128);
  if (!validAlbumId(id)) return null;
  const raw = Array.isArray(item.photos) ? item.photos : [];
  const seen = new Set<string>();
  const photos = raw.slice(0, 24).flatMap((entry, index) => {
    const key = text(object(entry)._key, 128) || `photo-${index}`;
    const photo = mapPhoto(entry, key, 1600);
    if (!photo || seen.has(key)) return [];
    seen.add(key);
    return [photo];
  });
  const info = object(item.info);
  const labels = { location: 'Location', camera: 'Camera', lens: 'Lens', aperture: 'Aperture' };
  return {
    id,
    title: text(item.title, 70) || 'Album wisuda',
    description: text(item.description, 350),
    revision: text(item._rev, 200),
    photos,
    source: 'sanity',
    info: Object.entries(labels).flatMap(([key, label]) =>
      text(info[key], 100) ? [{ label, value: text(info[key], 100) }] : [],
    ),
  };
}
