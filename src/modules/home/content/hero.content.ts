export interface HeroPhoto {
  id: string;
  src: string;
  alt: string;
  title: string;
  category: string;
  credit: string;
  creditUrl: string;
  position?: string;
}

export const heroPhotos: readonly HeroPhoto[] = [
  {
    id: 'portrait',
    src: '/images/demo/portrait.jpg',
    alt: 'Wisudawati berdiri dengan toga di halaman kampus',
    title: 'A chapter of your own.',
    category: 'PERSONAL',
    credit: 'Tri Vo',
    creditUrl: 'https://unsplash.com/photos/DGCbNsiwpFw',
    position: '50% 40%',
  },
  {
    id: 'friends',
    src: '/images/demo/friends.jpg',
    alt: 'Sahabat merayakan kelulusan di taman kampus',
    title: 'The days we will keep.',
    category: 'FRIENDSHIP',
    credit: 'Satria Perkasa',
    creditUrl: 'https://unsplash.com/photos/v9ArfhnfWrk',
    position: '26% 50%',
  },
  {
    id: 'smile',
    src: '/images/demo/smile.jpg',
    alt: 'Senyum seorang wisudawati mengenakan toga',
    title: 'Here is to you.',
    category: 'PORTRAITS',
    credit: 'Tri Vo',
    creditUrl: 'https://unsplash.com/photos/ItwNHDcO590',
    position: '50% 38%',
  },
  {
    id: 'duo',
    src: '/images/demo/couple.jpg',
    alt: 'Dua wisudawan berfoto bersama',
    title: 'Better, together.',
    category: 'TOGETHER',
    credit: 'Nqobile Vundla',
    creditUrl: 'https://unsplash.com/photos/zOt6a59k2BE',
    position: '50% 40%',
  },
  {
    id: 'together',
    src: '/images/demo/together.jpg',
    alt: 'Empat sahabat dalam toga di jalan setapak yang rindang',
    title: 'Look how far we came.',
    category: 'FRIENDSHIP',
    credit: 'Satria Perkasa',
    creditUrl: 'https://unsplash.com/@satriaperkasa',
    position: '67% 50%',
  },
  {
    id: 'little-joys',
    src: '/images/demo/smile.jpg',
    alt: 'Potret senyum kelulusan dalam hitam putih',
    title: 'The little joys.',
    category: 'LITTLE MOMENTS',
    credit: 'Tri Vo',
    creditUrl: 'https://unsplash.com/photos/ItwNHDcO590',
    position: '50% 30%',
  },
  {
    id: 'we-made-it',
    src: '/images/demo/friends.jpg',
    alt: 'Momen kebersamaan setelah wisuda',
    title: 'We made it.',
    category: 'CELEBRATION',
    credit: 'Satria Perkasa',
    creditUrl: 'https://unsplash.com/photos/v9ArfhnfWrk',
    position: '75% 50%',
  },
];
