import { defineField, defineType } from 'sanity';
import { nonBlank } from '../../validation/content';
import { requiredContentImage } from '../../validation/images';

export const storySection = defineType({
  name: 'storySection',
  title: 'Cerita dengan foto',
  type: 'object',
  fields: [
    defineField({
      name: 'title',
      title: 'Judul cerita',
      type: 'string',
      description: 'Contoh: Tentang perjalananmu. Maksimal 70 karakter.',
      validation: (rule) => rule.required().max(70).custom(nonBlank),
    }),
    defineField({
      name: 'body',
      title: 'Paragraf cerita',
      type: 'text',
      rows: 5,
      description: 'Isi paragraf utuh; baris mengikuti layar. Maksimal 650 karakter.',
      validation: (rule) => rule.required().max(650).custom(nonBlank),
    }),
    defineField({
      name: 'image',
      title: 'Foto cerita',
      type: 'contentImage',
      description: 'Foto pendamping cerita; pilih crop dan titik fokus wajah.',
      validation: requiredContentImage,
    }),
  ],
  preview: { select: { title: 'title', subtitle: 'body', media: 'image' } },
});
