import { defineField, defineType } from 'sanity';
import { nonBlank, validateCta } from '../../validation/content';

export const siteSettings = defineType({
  name: 'siteSettings',
  title: 'Pengaturan Website',
  type: 'document',
  groups: [
    { name: 'contact', title: 'Kontak', default: true },
    { name: 'footer', title: 'Footer' },
    { name: 'seo', title: 'SEO' },
  ],
  initialValue: { siteName: 'Estara' },
  fields: [
    defineField({
      name: 'siteName',
      title: 'Nama website',
      type: 'string',
      group: 'contact',
      description: 'Nama merek dan copyright. Maksimal 40 karakter.',
      validation: (rule) => rule.required().max(40).custom(nonBlank),
    }),
    defineField({
      name: 'whatsappNumber',
      title: 'Nomor WhatsApp',
      type: 'string',
      group: 'contact',
      description: 'Format internasional angka saja, tanpa + atau spasi. Contoh: 6281234567890.',
      validation: (rule) =>
        rule.required().regex(/^[1-9]\d{7,14}$/, { name: 'nomor internasional 8–15 digit' }),
    }),
    defineField({
      name: 'whatsappMessage',
      title: 'Pesan awal WhatsApp',
      type: 'text',
      rows: 3,
      group: 'contact',
      description: 'Pesan yang disiapkan saat tombol WhatsApp dibuka. Maksimal 300 karakter.',
      validation: (rule) => rule.required().max(300).custom(nonBlank),
    }),
    defineField({
      name: 'instagramUrl',
      title: 'Tautan Instagram',
      type: 'url',
      group: 'contact',
      description: 'URL HTTPS akun Instagram Estara.',
      validation: (rule) => rule.required().uri({ scheme: ['https'] }),
    }),
    defineField({
      name: 'instagramHandle',
      title: 'Nama akun Instagram',
      type: 'string',
      group: 'contact',
      description: 'Contoh @estaragraduation. Maksimal 50 karakter.',
      validation: (rule) => rule.required().max(50).custom(nonBlank),
    }),
    defineField({
      name: 'footer',
      title: 'Footer',
      type: 'object',
      group: 'footer',
      description: 'Ajakan dan tombol di bagian paling bawah website.',
      validation: (rule) => rule.required(),
      fields: [
        defineField({
          name: 'invitation',
          title: 'Kalimat ajakan',
          type: 'text',
          rows: 3,
          description: 'Teks “Momenmu layak…”; maksimal 160 karakter. Baris menyesuaikan layar.',
          validation: (rule) => rule.required().max(160).custom(nonBlank),
        }),
        defineField({
          name: 'cta',
          title: 'Tombol footer',
          type: 'cta',
          description: 'Label dan tujuan tombol Hubungi Estara.',
          validation: (rule) => rule.required().custom(validateCta),
        }),
      ],
    }),
    defineField({
      name: 'seo',
      title: 'Metadata halaman',
      type: 'object',
      group: 'seo',
      description:
        'Informasi untuk hasil pencarian dan tautan yang dibagikan. Tidak mengubah aturan noindex staging.',
      validation: (rule) => rule.required(),
      fields: [
        defineField({
          name: 'title',
          title: 'Judul SEO',
          type: 'string',
          description:
            'Target 50–60 karakter; maksimal 70. Panjang tampilan hasil pencarian dapat berbeda.',
          validation: (rule) => [
            rule.required().max(70).custom(nonBlank),
            rule.min(50).max(60).warning('Target editorial judul SEO: 50–60 karakter.'),
          ],
        }),
        defineField({
          name: 'description',
          title: 'Deskripsi SEO',
          type: 'text',
          rows: 3,
          description: 'Target 140–160 karakter; maksimal 200.',
          validation: (rule) => [
            rule.required().max(200).custom(nonBlank),
            rule.min(140).max(160).warning('Target editorial deskripsi SEO: 140–160 karakter.'),
          ],
        }),
        defineField({
          name: 'shareImage',
          title: 'Gambar berbagi',
          type: 'contentImage',
          description:
            'Opsional, rekomendasi 1200 × 630 px. Bila kosong, frontend memakai gambar default.',
        }),
      ],
    }),
  ],
  preview: {
    prepare: () => ({ title: 'Pengaturan Website', subtitle: 'Kontak, footer, dan SEO' }),
  },
});
