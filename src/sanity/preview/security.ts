import { validAlbumId } from '../content/mappers';

export const privateHeaders = {
  'Cache-Control': 'private, no-store, max-age=0',
  Vary: 'Cookie',
  'X-Robots-Tag': 'noindex, nofollow',
};

export function validPreviewPath(path: string) {
  if (!path.startsWith('/') || path.startsWith('//') || /[\\\r\n]/.test(path)) return false;
  try {
    const url = new URL(path, 'https://preview.invalid');
    if (
      url.origin !== 'https://preview.invalid' ||
      !['/', '/preview', '/preview/'].includes(url.pathname)
    )
      return false;
    if (
      [...url.searchParams.keys()].some(
        (key) => !['album', 'review', 'campus', 'sanity-preview-perspective'].includes(key),
      )
    )
      return false;
    const perspective = url.searchParams.get('sanity-preview-perspective');
    if (url.searchParams.getAll('sanity-preview-perspective').length > 1) return false;
    if (perspective && !['drafts', 'published'].includes(perspective)) return false;
    return ['album', 'review', 'campus'].every(
      (key) =>
        !url.searchParams.has(key) ||
        (url.searchParams.getAll(key).length === 1 &&
          validAlbumId(url.searchParams.get(key) || '')),
    );
  } catch {
    return false;
  }
}

// Accept old Studio bookmarks, but activate only the dedicated preview page.
export function previewDestination(path: string) {
  if (!validPreviewPath(path)) return null;
  const url = new URL(path, 'https://preview.invalid');
  return `/preview${url.search}${url.hash}`;
}

export function requestsPreview(request: Request) {
  const values = new URL(request.url).searchParams.getAll('preview');
  return values.length === 1 && values[0] === '1';
}

export function sameOriginRequest(request: Request) {
  const origin = request.headers.get('origin');
  if (!origin) return false;
  try {
    const source = new URL(origin);
    // Next may construct request.url with its internal listening hostname.
    // Host is the browser's destination; do not trust forwarded-host headers.
    const host = request.headers.get('host') || new URL(request.url).host;
    return ['http:', 'https:'].includes(source.protocol) && source.host === host;
  } catch {
    return false;
  }
}
