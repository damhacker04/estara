export interface AlbumPhoto {
  id: string;
  src: string;
  zoomSrc?: string;
  alt: string;
  position?: string;
}

export interface AlbumCard extends AlbumPhoto {
  title: string;
  category: string;
  source: 'sanity' | 'local';
  monochrome: boolean;
}

export interface AlbumDetail {
  id: string;
  title: string;
  description: string;
  photos: AlbumPhoto[];
  info: { label: string; value: string }[];
  revision: string;
  source: 'sanity' | 'local';
}

export interface HomeContent {
  cards: AlbumCard[];
  source: 'sanity' | 'local';
}
