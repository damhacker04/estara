import { defineField, defineType } from 'sanity';
import { nonBlank } from '../../validation/content';

export const campus = defineType({
  name: 'campus',
  title: 'Kampus',
  type: 'document',
  initialValue: { isActive: true },
  fields: [
    defineField({
      name: 'name',
      title: 'Nama lengkap kampus',
      type: 'string',
      description: 'Nama institusi, maksimal 120 karakter. Tidak menyiratkan kerja sama resmi.',
      validation: (rule) => rule.required().max(120).custom(nonBlank),
    }),
    defineField({
      name: 'shortName',
      title: 'Singkatan',
      type: 'string',
      description: 'Contoh PTIQ atau UBL; maksimal 30 karakter.',
      validation: (rule) => rule.required().max(30).custom(nonBlank),
    }),
    defineField({
      name: 'slug',
      title: 'Identitas kampus',
      type: 'slug',
      description: 'Unik dan stabil, dibuat dari nama kampus.',
      options: { source: 'name', maxLength: 96 },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'logo',
      title: 'Logo kampus',
      type: 'logoImage',
      description:
        'Wajib sebelum dipilih pada deretan logo About. Gunakan PNG/WebP transparan, ideal di bawah 200 KB.',
    }),
    defineField({
      name: 'city',
      title: 'Kota',
      type: 'string',
      description: 'Opsional; maksimal 80 karakter.',
      validation: (rule) => rule.max(80),
    }),
    defineField({
      name: 'isActive',
      title: 'Tampilkan kampus',
      type: 'boolean',
      description: 'Mengatur tampilan website setelah publish, bukan privasi data.',
    }),
  ],
  preview: { select: { title: 'name', subtitle: 'shortName', media: 'logo' } },
});
