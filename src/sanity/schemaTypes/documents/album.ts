import { defineArrayMember, defineField, defineType } from 'sanity';
import { nonBlank } from '../../validation/content';
import { requiredContentImage } from '../../validation/images';

export const album = defineType({
  name: 'album',
  title: 'Album',
  type: 'document',
  groups: [
    { name: 'main', title: 'Album', default: true },
    { name: 'photos', title: 'Foto' },
    { name: 'info', title: 'Informasi sesi' },
  ],
  initialValue: { isActive: true },
  fields: [
    defineField({
      name: 'title',
      title: 'Judul album',
      type: 'string',
      group: 'main',
      description: 'Tampil pada kartu hero dan di dalam album. Maksimal 70 karakter.',
      validation: (rule) => rule.required().max(70).custom(nonBlank),
    }),
    defineField({
      name: 'slug',
      title: 'Identitas tautan',
      type: 'slug',
      group: 'main',
      description: 'Buat dari judul. Harus unik; pertahankan setelah digunakan.',
      options: { source: 'title', maxLength: 96 },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'description',
      title: 'Deskripsi album',
      type: 'text',
      rows: 4,
      group: 'main',
      description: 'Paragraf di bawah judul album. Maksimal 350 karakter.',
      validation: (rule) => rule.required().max(350).custom(nonBlank),
    }),
    defineField({
      name: 'coverImage',
      title: 'Foto sampul',
      type: 'contentImage',
      group: 'main',
      description: 'Tampil di galeri hero. Dapat memakai aset yang sama dengan foto album.',
      validation: requiredContentImage,
    }),
    defineField({
      name: 'category',
      title: 'Kategori',
      type: 'string',
      group: 'main',
      description: 'Opsional, untuk pengelompokan album.',
      options: {
        list: ['Personal', 'Friendship', 'Family', 'Together', 'Celebration', 'Little Moments'],
      },
    }),
    defineField({
      name: 'campus',
      title: 'Kampus',
      type: 'reference',
      to: [{ type: 'campus' }],
      group: 'info',
      description: 'Opsional; pilih kampus yang terkait sesi ini.',
    }),
    defineField({
      name: 'shootDate',
      title: 'Tanggal sesi',
      type: 'date',
      group: 'info',
      description: 'Opsional; tanggal pemotretan.',
    }),
    defineField({
      name: 'info',
      title: 'Informasi pemotretan',
      type: 'object',
      group: 'info',
      description: 'Isi hanya informasi sesi yang benar. Kolom kosong tidak ditampilkan.',
      fields: [
        defineField({
          name: 'location',
          title: 'Lokasi',
          type: 'string',
          description: 'Lokasi pemotretan, maksimal 100 karakter.',
          validation: (rule) => rule.max(100),
        }),
        defineField({
          name: 'camera',
          title: 'Kamera',
          type: 'string',
          description: 'Kamera yang digunakan, maksimal 80 karakter.',
          validation: (rule) => rule.max(80),
        }),
        defineField({
          name: 'lens',
          title: 'Lensa',
          type: 'string',
          description: 'Lensa yang digunakan, maksimal 80 karakter.',
          validation: (rule) => rule.max(80),
        }),
        defineField({
          name: 'aperture',
          title: 'Bukaan lensa',
          type: 'string',
          description: 'Contoh f/1.8, maksimal 20 karakter.',
          validation: (rule) => rule.max(20),
        }),
      ],
    }),
    defineField({
      name: 'photos',
      title: 'Foto album',
      type: 'array',
      of: [defineArrayMember({ type: 'contentImage' })],
      group: 'photos',
      options: { layout: 'grid' },
      description:
        'Geser untuk mengurutkan. Nomor foto dihitung otomatis. Ideal 12–20, maksimal 24 foto.',
      validation: (rule) => rule.required().min(1).max(24),
    }),
    defineField({
      name: 'isActive',
      title: 'Tampilkan album',
      type: 'boolean',
      group: 'main',
      description:
        'Nonaktif menyembunyikan album dari tampilan setelah publish; tidak membuat data atau aset privat.',
    }),
  ],
  orderings: [
    {
      title: 'Tanggal sesi terbaru',
      name: 'shootDateDesc',
      by: [{ field: 'shootDate', direction: 'desc' }],
    },
  ],
  preview: {
    select: { title: 'title', media: 'coverImage', active: 'isActive', campus: 'campus.shortName' },
    prepare: ({ title, media, active, campus }) => ({
      title,
      media,
      subtitle: [active === false ? 'Disembunyikan' : 'Aktif', campus].filter(Boolean).join(' · '),
    }),
  },
});
