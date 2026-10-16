import { defineArrayMember, defineField, defineType } from 'sanity';
import { uniqueReferences } from '../../validation/content';

export const homePage = defineType({
  name: 'homePage',
  title: 'Beranda',
  type: 'document',
  fields: [
    defineField({
      name: 'featuredAlbums',
      title: 'Album pilihan hero',
      type: 'array',
      description:
        'Pilih lalu geser untuk mengurutkan. Ideal 5–8, maksimal 12 album unik. Opening mengikuti lima sampul pertama.',
      of: [
        defineArrayMember({
          type: 'reference',
          to: [{ type: 'album' }],
          options: { filter: 'isActive != false' },
        }),
      ],
      validation: (rule) => rule.required().min(1).max(12).custom(uniqueReferences),
    }),
  ],
  preview: { prepare: () => ({ title: 'Beranda', subtitle: 'Pilihan dan urutan album hero' }) },
});
