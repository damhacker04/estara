import 'server-only';
import { createClient } from '@sanity/client';
import { apiVersion, dataset, projectId } from '../env';
import {
  homeQuery,
  albumQuery,
  settingsQuery,
  aboutQuery,
  previewReviewQuery,
  previewCampusQuery,
} from './queries';
import { applyPreviewSelection, type PreviewSelection } from '../preview/selection';
import { cache } from 'react';
import { mapAbout, mapSettings } from './site-mappers';
import { fallbackSiteContent } from '@/modules/about/content/fallback';
import { mapAlbum, mapHome, validAlbumId } from './mappers';
import { fallbackAlbum, fallbackHome } from '@/modules/home/content/fallback';
import { contentCacheOptions, contentTags } from './cache';

const publicClient = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: false,
  perspective: 'published',
});

export function previewClient() {
  const token = process.env.SANITY_API_READ_TOKEN;
  if (!token) throw new Error('Preview draft belum dikonfigurasi.');
  return publicClient.withConfig({ token, perspective: 'drafts' });
}

async function query(
  query: string,
  params: Record<string, string | boolean>,
  preview: boolean,
  tags: string[],
) {
  const client = preview ? previewClient() : publicClient;
  return client.fetch<unknown>(query, params, {
    ...contentCacheOptions(preview, tags),
    timeout: 10_000,
  });
}

export async function getHomeContent(preview: boolean) {
  try {
    const data = await query(homeQuery, {}, preview, [contentTags.home]);
    // Missing published singleton during staged rollout: preserve approved demo.
    // An intentionally empty published selection must stay empty.
    return data ? mapHome(data) : preview ? mapHome(null) : fallbackHome;
  } catch {
    if (preview) throw new Error('Konten preview belum dapat dimuat.');
    return fallbackHome;
  }
}

export async function getAlbumContent(id: string, preview: boolean) {
  if (!validAlbumId(id)) return null;
  if (id.startsWith('local-')) {
    // Local IDs are only available while the homepage is using local fallback.
    const home = await getHomeContent(preview);
    return home.source === 'local' ? fallbackAlbum(id) : null;
  }
  return mapAlbum(await query(albumQuery, { id, preview }, preview, [contentTags.album(id)]));
}

export const getSettings = cache(async (preview: boolean) => {
  try {
    const raw = await query(settingsQuery, {}, preview, [contentTags.settings]);
    return raw || preview ? mapSettings(raw) : fallbackSiteContent.settings;
  } catch {
    if (preview) throw new Error('Pengaturan preview belum dapat dimuat.');
    return fallbackSiteContent.settings;
  }
});

export async function getSiteContent(preview: boolean, selection: PreviewSelection = {}) {
  const [settings, raw] = await Promise.all([
    getSettings(preview),
    query(aboutQuery, {}, preview, [contentTags.about]).catch(() => {
      if (preview) throw new Error('Konten About preview belum dapat dimuat.');
      return null;
    }),
  ]);
  const about =
    raw || preview
      ? mapAbout(raw, settings)
      : {
          ...fallbackSiteContent.about,
          closing: fallbackSiteContent.about.closing && {
            ...fallbackSiteContent.about.closing,
            cta: settings.instagramUrl
              ? { label: 'Ceritakan harimu', href: settings.instagramUrl }
              : null,
          },
        };
  const [review, campus] = await Promise.all([
    selection.review && validAlbumId(selection.review)
      ? query(previewReviewQuery, { id: selection.review }, preview, [contentTags.about])
      : null,
    selection.campus && validAlbumId(selection.campus)
      ? query(previewCampusQuery, { id: selection.campus }, preview, [contentTags.about])
      : null,
  ]);
  return applyPreviewSelection({ settings, about }, selection, review, campus);
}
