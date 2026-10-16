import { defineArrayMember, defineField, defineType } from 'sanity';
import { validateAbout } from '../../validation/content';

export const aboutPage = defineType({
  name: 'aboutPage',
  title: 'Tentang Estara',
  type: 'document',
  groups: [
    { name: 'intro', title: 'Pembuka', default: true },
    { name: 'story', title: 'Cerita' },
    { name: 'moments', title: 'Momen' },
    { name: 'testimonials', title: 'Testimoni' },
    { name: 'closing', title: 'Penutup' },
    { name: 'campuses', title: 'Kampus' },
  ],
  fields: [
    defineField({ name: 'intro', title: 'Pembuka', type: 'aboutIntro', group: 'intro' }),
    defineField({ name: 'ribbon', title: 'Deretan foto', type: 'aboutRibbon', group: 'intro' }),
    defineField({ name: 'manifesto', title: 'Perkenalan', type: 'aboutManifesto', group: 'intro' }),
    defineField({
      name: 'storyBanner',
      title: 'Banner cerita',
      type: 'aboutStoryBanner',
      group: 'story',
    }),
    defineField({
      name: 'storySections',
      title: 'Cerita',
      type: 'array',
      group: 'story',
      of: [defineArrayMember({ type: 'storySection' })],
      description: '0–4 cerita, ideal 2. Urutan item menentukan urutan di website.',
      validation: (rule) => rule.max(4),
    }),
    defineField({
      name: 'moments',
      title: 'Momen yang berarti',
      type: 'aboutMoments',
      group: 'moments',
    }),
    defineField({
      name: 'testimonials',
      title: 'Testimoni pilihan',
      type: 'aboutTestimonials',
      group: 'testimonials',
    }),
    defineField({ name: 'closing', title: 'Penutup', type: 'aboutClosing', group: 'closing' }),
    defineField({
      name: 'campuses',
      title: 'Kampus pilihan',
      type: 'aboutCampuses',
      group: 'campuses',
    }),
  ],
  validation: (rule) => rule.custom(validateAbout),
  preview: { prepare: () => ({ title: 'Tentang Estara', subtitle: 'Konten editorial website' }) },
});
