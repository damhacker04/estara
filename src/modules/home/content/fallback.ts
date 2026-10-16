import { heroPhotos } from './hero.content';
import type { AlbumDetail, HomeContent } from '../types';

export const fallbackHome: HomeContent = {
  source: 'local',
  cards: heroPhotos.map((photo) => ({
    id: `local-${photo.id}`,
    src: photo.src,
    alt: photo.alt,
    title: photo.title,
    position: photo.position,
    category: photo.category,
    source: 'local',
    monochrome: photo.id === 'little-joys',
  })),
};

export function fallbackAlbum(id: string): AlbumDetail | null {
  const cover = fallbackHome.cards.find((photo) => photo.id === id);
  if (!cover) return null;
  const ordered = [cover, ...fallbackHome.cards.filter((photo) => photo.id !== id)];
  return {
    id,
    title: cover.title,
    source: 'local',
    revision: 'local-v1',
    description:
      'Merayakan perjalanan, senyum lega, dan orang-orang yang membuat hari wisudamu berarti.',
    // Never present the former demo camera/location values as verified metadata.
    info: [],
    photos: ordered.filter(
      (photo, index) => ordered.findIndex((item) => item.src === photo.src) === index,
    ),
  };
}
