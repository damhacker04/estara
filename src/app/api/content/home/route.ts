import { previewState } from '@/sanity/preview/server';
import { getHomeContent } from '@/sanity/content/server';
import { privateHeaders, requestsPreview } from '@/sanity/preview/security';

export async function GET(request: Request) {
  const { enabled, drafts } = await previewState(requestsPreview(request));
  if (!enabled) return new Response('Unauthorized', { status: 401, headers: privateHeaders });
  try {
    return Response.json(await getHomeContent(drafts), { headers: privateHeaders });
  } catch {
    return Response.json(
      { error: 'Preview belum dapat diperbarui.' },
      { status: 503, headers: privateHeaders },
    );
  }
}
