import { defineField, defineType } from 'sanity';
import { validateCta } from '../../validation/content';

export const cta = defineType({
  name: 'cta',
  title: 'Tombol ajakan',
  type: 'object',
  fields: [
    defineField({
      name: 'label',
      title: 'Tulisan tombol',
      type: 'string',
      description: 'Contoh: Ceritakan harimu. Maksimal 40 karakter.',
      validation: (rule) => rule.max(40),
    }),
    defineField({
      name: 'destination',
      title: 'Tujuan tombol',
      type: 'string',
      initialValue: 'instagram',
      description: 'Instagram dan WhatsApp mengikuti Pengaturan Website.',
      options: {
        list: [
          { title: 'Instagram', value: 'instagram' },
          { title: 'WhatsApp', value: 'whatsapp' },
          { title: 'Tautan khusus', value: 'custom' },
        ],
        layout: 'radio',
      },
    }),
    defineField({
      name: 'customUrl',
      title: 'Tautan khusus',
      type: 'url',
      description: 'Wajib untuk tujuan khusus. Gunakan HTTPS.',
      hidden: ({ parent }) => parent?.destination !== 'custom',
    }),
  ],
  validation: (rule) => rule.custom(validateCta),
  preview: { select: { title: 'label', subtitle: 'destination' } },
});
