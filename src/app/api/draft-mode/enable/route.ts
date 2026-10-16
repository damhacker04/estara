import { defineEnableDraftMode } from 'next-sanity/draft-mode';
import { previewClient } from '@/sanity/content/server';
import { privateHeaders, previewDestination } from '@/sanity/preview/security';

export async function GET(request: Request) {
  const url = new URL(request.url);
  if (!url.searchParams.get('sanity-preview-secret'))
    return new Response('Unauthorized', { status: 401, headers: privateHeaders });
  const destination = previewDestination(url.searchParams.get('sanity-preview-pathname') || '/');
  if (!destination) {
    return new Response('Invalid preview path', { status: 400, headers: privateHeaders });
  }
  if (!process.env.SANITY_API_READ_TOKEN)
    return new Response('Preview unavailable', { status: 503, headers: privateHeaders });
  // Sanity validates the short-lived Presentation secret before enabling cookies.
  // Never catch Next's redirect exception here.
  url.searchParams.set('sanity-preview-pathname', destination);
  return defineEnableDraftMode({ client: previewClient() }).GET(new Request(url, request));
}
