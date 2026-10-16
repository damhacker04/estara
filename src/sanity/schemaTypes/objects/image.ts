import { defineField, defineType } from 'sanity';
import { assetSize, imageContent, imageLimits } from '../../validation/images';

function imageType(name: string, title: string, altRequired: boolean) {
  return defineType({
    name,
    title,
    type: 'image',
    options: { hotspot: true, accept: 'image/jpeg,image/png,image/webp,image/avif' },
    fields: [
      defineField({
        name: 'alt',
        title: 'Deskripsi alternatif',
        type: 'string',
        description: altRequired
          ? 'Jelaskan isi foto untuk pembaca layar. Maksimal 160 karakter.'
          : 'Opsional untuk logo; website dapat memakai nama lengkap kampus.',
        validation: (rule) => rule.max(160),
      }),
      defineField({
        name: 'caption',
        title: 'Keterangan foto',
        type: 'text',
        rows: 2,
        description: 'Opsional, maksimal 200 karakter. Tidak otomatis menambah teks pada desain.',
        validation: (rule) => rule.max(200),
      }),
      defineField({
        name: 'credit',
        title: 'Kredit foto',
        type: 'string',
        description: 'Nama pembuat atau sumber aset ilustrasi; maksimal 100 karakter.',
        validation: (rule) => rule.max(100),
      }),
      defineField({
        name: 'sourceUrl',
        title: 'Tautan sumber',
        type: 'url',
        description: 'Opsional. Tautan HTTP/HTTPS sumber foto.',
        validation: (rule) => rule.uri({ scheme: ['http', 'https'] }),
      }),
    ],
    validation: (rule) => [
      rule.custom(imageContent(altRequired)),
      rule.custom(assetSize(imageLimits.maximum)),
      rule
        .custom(assetSize(altRequired ? imageLimits.warning : imageLimits.logoWarning, true))
        .warning(),
    ],
    preview: {
      select: { title: 'alt', subtitle: 'caption', media: 'asset' },
      prepare: ({ title: alt, subtitle, media }) => ({ title: alt || title, subtitle, media }),
    },
  });
}

export const contentImage = imageType('contentImage', 'Foto', true);
export const logoImage = imageType('logoImage', 'Logo kampus', false);
