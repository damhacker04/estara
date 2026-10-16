import { defineField, defineType } from 'sanity';

export const textItem = defineType({
  name: 'textItem',
  title: 'Item teks',
  type: 'object',
  fields: [
    defineField({
      name: 'text',
      title: 'Teks',
      type: 'string',
      description:
        'Isi satu kata, baris judul, atau poin. Batas panjang mengikuti bagian tempat item dipakai.',
    }),
  ],
  preview: { select: { title: 'text' } },
});
