export const aboutSections = [
  { id: 'tentang', label: 'Tentang' },
  { id: 'cerita', label: 'Cerita kami' },
  { id: 'pengalaman', label: 'Pengalaman' },
  { id: 'contact', label: 'Mari bercerita' },
] as const;

export const moments = [
  {
    title: 'Untuk dirimu.',
    text: 'Untuk semua langkah kecil yang akhirnya membawamu ke hari ini. Sebuah potret, sebuah pengingat: kamu sudah sejauh ini.',
    photo: '/images/demo/portrait.jpg',
    alt: 'Potret wisudawati di halaman kampus',
    label: '01 / PERSONAL',
  },
  {
    title: 'Untuk kebersamaan.',
    text: 'Ada orang-orang yang membuat perjalanan ini terasa lebih ringan. Simpan tawa, pelukan, dan kebersamaan yang ingin kamu ingat.',
    photo: '/images/demo/friends.jpg',
    alt: 'Sahabat berbagi senyum pada hari kelulusan',
    label: '02 / TOGETHER',
  },
  {
    title: 'Untuk babak baru.',
    text: 'Hari ini menutup satu cerita dan membuka banyak kemungkinan. Rayakan dengan caramu sendiri, bersama orang-orang yang berarti.',
    photo: '/images/demo/couple.jpg',
    alt: 'Dua wisudawan merayakan awal perjalanan baru',
    label: '03 / A NEW CHAPTER',
  },
] as const;
