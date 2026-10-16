import 'server-only';
import { createClient } from '@sanity/client';
import { apiVersion, dataset, projectId } from '../env';
import { homeQuery, albumQuery, settingsQuery, aboutQuery } from './queries';
import { cache } from 'react';
import { mapAbout, mapSettings } from './site-mappers';
import { fallbackSiteContent } from '@/modules/about/content/fallback';
import { mapAlbum, mapHome, validAlbumId } from './mappers';
import { fallbackAlbum, fallbackHome } from '@/modules/home/content/fallback';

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

async function query(query: string, params: Record<string, string | boolean>, preview: boolean) {
  const client = preview ? previewClient() : publicClient;
  return client.fetch<unknown>(query, params, {
    ...(preview ? { cache: 'no-store' } : { next: { revalidate: 30 } }),
    timeout: 10_000,
  });
}

export async function getHomeContent(preview: boolean) {
  try {
    const data = await query(homeQuery, {}, preview);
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
  return mapAlbum(await query(albumQuery, { id, preview }, preview));
}

export const getSettings = cache(async (preview: boolean) => {
  try {
    const raw = await query(settingsQuery, {}, preview);
    return raw || preview ? mapSettings(raw) : fallbackSiteContent.settings;
  } catch {
    if (preview) throw new Error('Pengaturan preview belum dapat dimuat.');
    return fallbackSiteContent.settings;
  }
});

export async function getSiteContent(preview: boolean) {
  const [settings, raw] = await Promise.all([
    getSettings(preview),
    query(aboutQuery, {}, preview).catch(() => {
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
  return { settings, about };
}
