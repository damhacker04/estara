import { defineField, defineType } from 'sanity';
import { nonBlank } from '../../validation/content';
import { requiredContentImage } from '../../validation/images';

export const testimonial = defineType({
  name: 'testimonial',
  title: 'Testimoni',
  type: 'document',
  initialValue: { isActive: true, isSample: true },
  fields: [
    defineField({
      name: 'reviewerName',
      title: 'Nama reviewer',
      type: 'string',
      description: 'Nama di bawah ulasan; maksimal 60 karakter.',
      validation: (rule) => rule.required().max(60).custom(nonBlank),
    }),
    defineField({
      name: 'quote',
      title: 'Isi ulasan',
      type: 'text',
      rows: 5,
      description: 'Ideal 150–300 karakter; maksimal 450 karakter.',
      validation: (rule) => rule.required().max(450).custom(nonBlank),
    }),
    defineField({
      name: 'photo',
      title: 'Foto reviewer',
      type: 'contentImage',
      description: 'Foto yang mendampingi ulasan pada carousel.',
      validation: requiredContentImage,
    }),
    defineField({
      name: 'campus',
      title: 'Kampus reviewer',
      type: 'reference',
      to: [{ type: 'campus' }],
      description: 'Opsional; hubungan dengan data kampus.',
    }),
    defineField({
      name: 'album',
      title: 'Album terkait',
      type: 'reference',
      to: [{ type: 'album' }],
      description: 'Opsional; sesi foto yang diulas.',
    }),
    defineField({
      name: 'isSample',
      title: 'Ulasan contoh',
      type: 'boolean',
      description: 'Biarkan aktif untuk data dummy. Matikan hanya setelah ulasan asli tersedia.',
    }),
    defineField({
      name: 'isActive',
      title: 'Tampilkan ulasan',
      type: 'boolean',
      description: 'Ulasan aktif masih perlu dipilih di Tentang Estara. Bukan pengaturan privasi.',
    }),
  ],
  preview: {
    select: { title: 'reviewerName', media: 'photo', sample: 'isSample', active: 'isActive' },
    prepare: ({ title, media, sample, active }) => ({
      title,
      media,
      subtitle: `${sample ? 'Contoh ulasan' : 'Ulasan asli'}${active === false ? ' · Disembunyikan' : ''}`,
    }),
  },
});
