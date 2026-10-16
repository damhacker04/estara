import { getSiteContent } from '@/sanity/content/server';
import { previewState } from '@/sanity/preview/server';
import { privateHeaders, requestsPreview } from '@/sanity/preview/security';
import { previewSelection } from '@/sanity/preview/selection';

export async function GET(request: Request) {
  const { enabled, drafts } = await previewState(requestsPreview(request));
  if (!enabled) return new Response('Unauthorized', { status: 401, headers: privateHeaders });
  const params = new URL(request.url).searchParams;
  const selection = previewSelection(enabled, {
    review: params.get('review'),
    campus: params.get('campus'),
  });
  try {
    return Response.json(await getSiteContent(drafts, selection), { headers: privateHeaders });
  } catch {
    return Response.json(
      { error: 'Preview About dan pengaturan belum dapat diperbarui.' },
      { status: 503, headers: privateHeaders },
    );
  }
}
