import type { SiteContent } from '../types';

// Approved local demo snapshot, retained until the corresponding singleton is published.
export const fallbackSiteContent: SiteContent = {
  settings: {
    instagramUrl: 'https://www.instagram.com/estaragraduation/',
    whatsappUrl:
      'https://wa.me/6281282494477?text=Halo%20Estara%2C%20info%20pricelist%20nya%20dong%20kak!',
    source: 'local',
    name: 'Estara',
    instagramHandle: '@estaragraduation',
    footer: {
      invitation: 'Momenmu layak untuk dikenang. Mari ceritakan hari wisudamu.',
      cta: {
        label: 'Hubungi Estara',
        href: 'https://www.instagram.com/estaragraduation/',
      },
    },
    seo: {
      title: 'Estara — A chapter worth remembering',
      description:
        'Fotografi wisuda, untuk semua langkah yang membawamu ke sini. Konsep desain Estara.',
      shareImage: null,
    },
  },
  about: {
    source: 'local',
    intro: {
      prefix: 'Crafted With',
      words: [
        {
          id: 'text-1',
          text: 'Love',
        },
        {
          id: 'text-2',
          text: 'Feeling',
        },
        {
          id: 'text-3',
          text: 'Authenticity',
        },
      ],
    },
    ribbon: [
      {
        id: 'portrait',
        src: '/images/demo/portrait.jpg',
        zoomSrc: '/images/demo/portrait.jpg',
        alt: 'Wisudawati berdiri dengan toga di halaman kampus',
        position: '50% 50%',
      },
      {
        id: 'friends',
        src: '/images/demo/friends.jpg',
        zoomSrc: '/images/demo/friends.jpg',
        alt: 'Sahabat merayakan kelulusan di taman kampus',
        position: '50% 50%',
      },
      {
        id: 'smile',
        src: '/images/demo/smile.jpg',
        zoomSrc: '/images/demo/smile.jpg',
        alt: 'Senyum seorang wisudawati mengenakan toga',
        position: '50% 50%',
      },
      {
        id: 'duo',
        src: '/images/demo/couple.jpg',
        zoomSrc: '/images/demo/couple.jpg',
        alt: 'Dua wisudawan berfoto bersama',
        position: '50% 50%',
      },
      {
        id: 'together',
        src: '/images/demo/together.jpg',
        zoomSrc: '/images/demo/together.jpg',
        alt: 'Empat sahabat dalam toga di jalan setapak yang rindang',
        position: '50% 50%',
      },
    ],
    manifesto: {
      title: 'A chapter worth remembering.',
      body: 'Hari wisuda bukan hanya tentang toga. Ada perjalanan panjang, senyum lega, dan orang-orang yang selalu ada. Estara hadir untuk mengabadikan cerita itu dengan cara yang personal dan hangat. Kami ingin setiap foto membawa kembali rasa bahagia hari itu, bahkan ketika kamu membuka lembaran hidup yang baru.',
    },
    banner: {
      image: {
        id: 'banner',
        src: '/images/demo/couple.jpg',
        zoomSrc: '/images/demo/couple.jpg',
        alt: 'Dua wisudawan merayakan perjalanan bersama',
        position: '50% 50%',
      },
      lines: [
        {
          id: 'text-1',
          text: 'A',
        },
        {
          id: 'text-2',
          text: 'Journey',
        },
        {
          id: 'text-3',
          text: 'Woven',
        },
        {
          id: 'text-4',
          text: 'in',
        },
        {
          id: 'text-5',
          text: 'Memories',
        },
      ],
    },
    stories: [
      {
        id: 'perjalananmu',
        title: 'Tentang perjalananmu',
        body: 'Setiap orang sampai di hari wisuda dengan cerita yang berbeda. Ada perjuangan yang sunyi, persahabatan yang tumbuh, dan mimpi yang pelan-pelan menjadi nyata. Itulah yang ingin kami simpan. Bukan hanya bagaimana hari itu terlihat, tetapi juga bagaimana rasanya menjadi dirimu saat itu.',
        image: {
          id: 'perjalananmu',
          src: '/images/demo/portrait.jpg',
          zoomSrc: '/images/demo/portrait.jpg',
          alt: 'Wisudawati berdiri di halaman kampus',
          position: '50% 50%',
        },
      },
      {
        id: 'menjadi-dirimu',
        title: 'Ruang untuk menjadi dirimu',
        body: 'Kami menyukai foto yang terasa dekat: ekspresi yang lepas, gerakan kecil, dan tawa di sela-sela momen. Keindahan yang tidak perlu dipaksakan. Dengan arahan yang sederhana dan suasana yang hangat, kami ingin sesi foto menjadi bagian menyenangkan dari hari wisudamu.',
        image: {
          id: 'menjadi-dirimu',
          src: '/images/demo/smile.jpg',
          zoomSrc: '/images/demo/smile.jpg',
          alt: 'Senyum spontan pada hari wisuda',
          position: '50% 50%',
        },
      },
    ],
    moments: {
      first: {
        id: 'first',
        src: '/images/demo/smile.jpg',
        zoomSrc: '/images/demo/smile.jpg',
        alt: 'Detail potret kelulusan dalam hitam putih',
        position: '50% 50%',
      },
      second: {
        id: 'second',
        src: '/images/demo/together.jpg',
        zoomSrc: '/images/demo/together.jpg',
        alt: 'Kebersamaan para sahabat setelah wisuda',
        position: '50% 50%',
      },
      title: 'Momen yang berarti',
      body: 'Estara mengabadikan hari wisuda dengan perhatian pada cerita di baliknya. Dari potret diri hingga kebersamaan dengan orang-orang terdekat, setiap momen punya arti. Personal, hangat, dan penuh cerita—sebuah kenangan yang tetap terasa dekat, ke mana pun langkahmu berikutnya.',
      items: [
        {
          id: 'text-1',
          text: 'Dirimu dan pencapaianmu',
        },
        {
          id: 'text-2',
          text: 'Sahabat seperjalanan',
        },
        {
          id: 'text-3',
          text: 'Orang-orang terdekat',
        },
        {
          id: 'text-4',
          text: 'Tawa di sela perayaan',
        },
        {
          id: 'text-5',
          text: 'Awal sebuah babak baru',
        },
      ],
    },
    testimonials: [
      {
        id: 'testimonial-nadia-putri',
        name: 'Nadia Putri',
        quote:
          'Awalnya aku agak canggung di depan kamera, tapi tim Estara membantu memberi arahan dengan santai. Hasilnya terasa natural dan benar-benar menggambarkan bahagianya hari wisudaku.',
        photo: {
          id: 'testimonial-nadia-putri',
          src: '/images/demo/portrait.jpg',
          zoomSrc: '/images/demo/portrait.jpg',
          alt: 'Foto ilustrasi untuk testimoni contoh; bukan identitas pemberi ulasan.',
          position: '50% 50%',
        },
        isSample: true,
      },
      {
        id: 'testimonial-alya-maharani',
        name: 'Alya Maharani',
        quote:
          'Senang sekali bisa menyimpan momen wisuda bersama sahabat lewat Estara. Proses fotonya menyenangkan, dan momen kecil yang paling berarti juga ikut tertangkap.',
        photo: {
          id: 'testimonial-alya-maharani',
          src: '/images/demo/friends.jpg',
          zoomSrc: '/images/demo/friends.jpg',
          alt: 'Foto ilustrasi untuk testimoni contoh; bukan identitas pemberi ulasan.',
          position: '50% 50%',
        },
        isSample: true,
      },
      {
        id: 'testimonial-raka-pratama',
        name: 'Raka Pratama',
        quote:
          'Dari awal sampai selesai, suasananya nyaman dan tidak terburu-buru. Terima kasih Estara sudah membantu mengabadikan hari yang istimewa bersama orang-orang terdekat.',
        photo: {
          id: 'testimonial-raka-pratama',
          src: '/images/demo/couple.jpg',
          zoomSrc: '/images/demo/couple.jpg',
          alt: 'Foto ilustrasi untuk testimoni contoh; bukan identitas pemberi ulasan.',
          position: '50% 50%',
        },
        isSample: true,
      },
    ],
    closing: {
      lines: [
        {
          id: 'text-1',
          text: 'Untuk hari ini.',
        },
        {
          id: 'text-2',
          text: 'Untuk nanti.',
        },
      ],
      body: 'Suatu hari, foto-foto ini akan membawamu kembali. Ke pelukan yang hangat, ke tawa yang lepas, dan ke rasa bangga yang sulit dijelaskan. Mari simpan cerita wisudamu dengan cara yang terasa seperti dirimu.',
      cta: {
        label: 'Ceritakan harimu',
        href: 'https://www.instagram.com/estaragraduation/',
      },
    },
    campuses: {
      title: 'Cerita dari berbagai kampus',
      subtitle: 'Beragam almamater, satu momen yang berarti.',
      items: [
        {
          id: 'campus-ptiq',
          name: 'Universitas PTIQ Jakarta',
          logo: {
            id: 'campus-ptiq',
            src: '/images/campuses/ptiq.webp',
            zoomSrc: '/images/campuses/ptiq.webp',
            alt: 'Universitas PTIQ Jakarta',
            position: '50% 50%',
          },
          slug: 'ptiq',
        },
        {
          id: 'campus-iiq',
          name: 'Institut Ilmu Al-Qur’an Jakarta',
          logo: {
            id: 'campus-iiq',
            src: '/images/campuses/iiq.webp',
            zoomSrc: '/images/campuses/iiq.webp',
            alt: 'Institut Ilmu Al-Qur’an Jakarta',
            position: '50% 50%',
          },
          slug: 'iiq',
        },
        {
          id: 'campus-ubl',
          name: 'Universitas Budi Luhur',
          logo: {
            id: 'campus-ubl',
            src: '/images/campuses/ubl.webp',
            zoomSrc: '/images/campuses/ubl.webp',
            alt: 'Universitas Budi Luhur',
            position: '50% 50%',
          },
          slug: 'ubl',
        },
        {
          id: 'campus-unindra',
          name: 'Universitas Indraprasta PGRI',
          logo: {
            id: 'campus-unindra',
            src: '/images/campuses/unindra.webp',
            zoomSrc: '/images/campuses/unindra.webp',
            alt: 'Universitas Indraprasta PGRI',
            position: '50% 50%',
          },
          slug: 'unindra',
        },
        {
          id: 'campus-uin',
          name: 'UIN Syarif Hidayatullah Jakarta',
          logo: {
            id: 'campus-uin',
            src: '/images/campuses/uin.webp',
            zoomSrc: '/images/campuses/uin.webp',
            alt: 'UIN Syarif Hidayatullah Jakarta',
            position: '50% 50%',
          },
          slug: 'uin',
        },
      ],
    },
  },
};
