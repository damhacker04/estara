import { defineArrayMember, defineField, defineType } from 'sanity';
import { textItems, uniqueImages, uniqueReferences } from '../../validation/content';
import { campusLogos } from '../../validation/images';

const enabled = () =>
  defineField({
    name: 'enabled',
    title: 'Tampilkan bagian ini',
    type: 'boolean',
    initialValue: true,
    description: 'Nonaktifkan untuk menyembunyikan bagian tanpa menghapus isinya.',
  });

export const aboutIntro = defineType({
  name: 'aboutIntro',
  title: 'Pembuka',
  type: 'object',
  fields: [
    defineField({
      name: 'prefix',
      title: 'Teks pembuka',
      type: 'string',
      description: 'Contoh: Crafted With.',
      validation: (rule) => rule.max(30),
    }),
    defineField({
      name: 'rotatingWords',
      title: 'Kata bergantian',
      type: 'array',
      of: [defineArrayMember({ type: 'textItem' })],
      description: '1–4 kata; maksimal 16 karakter per item. Satu kata akan tampil statis.',
      validation: (rule) => rule.max(4).custom(textItems(16)),
    }),
  ],
});

export const aboutRibbon = defineType({
  name: 'aboutRibbon',
  title: 'Deretan foto',
  type: 'object',
  fields: [
    enabled(),
    defineField({
      name: 'images',
      title: 'Foto',
      type: 'array',
      of: [defineArrayMember({ type: 'contentImage' })],
      options: { layout: 'grid' },
      description: 'Ideal 5–6 foto, maksimal 8 foto unik. Minimal satu saat aktif.',
      validation: (rule) => rule.max(8).custom(uniqueImages),
    }),
  ],
});

export const aboutManifesto = defineType({
  name: 'aboutManifesto',
  title: 'Perkenalan',
  type: 'object',
  fields: [
    enabled(),
    defineField({
      name: 'title',
      title: 'Judul',
      type: 'string',
      validation: (rule) => rule.max(80),
    }),
    defineField({
      name: 'body',
      title: 'Paragraf perkenalan',
      type: 'text',
      rows: 5,
      description: 'Simpan sebagai satu paragraf; pemenggalan baris diatur website.',
      validation: (rule) => rule.max(650),
    }),
  ],
});

export const aboutStoryBanner = defineType({
  name: 'aboutStoryBanner',
  title: 'Banner cerita',
  type: 'object',
  fields: [
    enabled(),
    defineField({ name: 'image', title: 'Foto latar', type: 'contentImage' }),
    defineField({
      name: 'lines',
      title: 'Baris judul',
      type: 'array',
      of: [defineArrayMember({ type: 'textItem' })],
      description: '3–5 baris saat aktif, maksimal 16 karakter per baris.',
      validation: (rule) => rule.max(5).custom(textItems(16)),
    }),
  ],
});

export const aboutMoments = defineType({
  name: 'aboutMoments',
  title: 'Momen yang berarti',
  type: 'object',
  fields: [
    enabled(),
    defineField({ name: 'backgroundFirst', title: 'Foto sebelum transisi', type: 'contentImage' }),
    defineField({ name: 'backgroundSecond', title: 'Foto setelah transisi', type: 'contentImage' }),
    defineField({
      name: 'body',
      title: 'Paragraf momen',
      type: 'text',
      rows: 5,
      validation: (rule) => rule.max(600),
    }),
    defineField({
      name: 'title',
      title: 'Judul daftar momen',
      type: 'string',
      validation: (rule) => rule.max(60),
    }),
    defineField({
      name: 'items',
      title: 'Daftar momen',
      type: 'array',
      of: [defineArrayMember({ type: 'textItem' })],
      description: '1–6 item saat aktif, maksimal 50 karakter per item.',
      validation: (rule) => rule.max(6).custom(textItems(50)),
    }),
  ],
});

export const aboutTestimonials = defineType({
  name: 'aboutTestimonials',
  title: 'Testimoni pilihan',
  type: 'object',
  fields: [
    enabled(),
    defineField({
      name: 'items',
      title: 'Testimoni dan urutan',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'reference',
          to: [{ type: 'testimonial' }],
          options: { filter: 'isActive != false' },
        }),
      ],
      description: 'Maksimal 6, ideal 3–5. Daftar kosong menyembunyikan bagian ini.',
      validation: (rule) => rule.max(6).custom(uniqueReferences),
    }),
  ],
});

export const aboutClosing = defineType({
  name: 'aboutClosing',
  title: 'Penutup',
  type: 'object',
  fields: [
    enabled(),
    defineField({
      name: 'titleLines',
      title: 'Baris judul',
      type: 'array',
      of: [defineArrayMember({ type: 'textItem' })],
      description: '1–2 baris saat aktif, maksimal 40 karakter per baris.',
      validation: (rule) => rule.max(2).custom(textItems(40)),
    }),
    defineField({
      name: 'body',
      title: 'Paragraf penutup',
      type: 'text',
      rows: 5,
      validation: (rule) => rule.max(500),
    }),
    defineField({ name: 'cta', title: 'Tombol ajakan (opsional)', type: 'cta' }),
  ],
});

export const aboutCampuses = defineType({
  name: 'aboutCampuses',
  title: 'Kampus pilihan',
  type: 'object',
  fields: [
    enabled(),
    defineField({
      name: 'title',
      title: 'Judul',
      type: 'string',
      validation: (rule) => rule.max(80),
    }),
    defineField({
      name: 'subtitle',
      title: 'Kalimat pendamping',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.max(160),
    }),
    defineField({
      name: 'items',
      title: 'Kampus dan urutan',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'reference',
          to: [{ type: 'campus' }],
          options: { filter: 'isActive != false' },
        }),
      ],
      description:
        'Maksimal 12, ideal 5–8. Kampus yang dipilih wajib memiliki logo. Daftar kosong menyembunyikan bagian ini.',
      validation: (rule) => [rule.max(12).custom(uniqueReferences), rule.custom(campusLogos)],
    }),
  ],
});
