import { dataset, projectId } from '../env';

const prefix = `sanity:${projectId}:${dataset}:published`;
export const contentTags = {
  home: `${prefix}:home`,
  about: `${prefix}:about`,
  settings: `${prefix}:settings`,
  album: (id: string) => `${prefix}:album:${id}`,
};

// Retain a fallback while webhook delivery is unavailable or being configured.
export const publishedRevalidateSeconds = 30;
export function contentCacheOptions(preview: boolean, tags: string[]) {
  return preview
    ? { cache: 'no-store' as const }
    : { cache: 'force-cache' as const, next: { revalidate: publishedRevalidateSeconds, tags } };
}
