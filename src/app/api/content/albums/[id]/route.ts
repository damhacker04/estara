import { previewState } from '@/sanity/preview/server';
import { getAlbumContent } from '@/sanity/content/server';
import { validAlbumId } from '@/sanity/content/mappers';
import { privateHeaders, requestsPreview } from '@/sanity/preview/security';

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!validAlbumId(id))
    return Response.json(
      { error: 'Album tidak ditemukan.' },
      { status: 404, headers: privateHeaders },
    );
  try {
    const preview = requestsPreview(request);
    const state = await previewState(preview);
    if (preview && !state.enabled)
      return new Response('Unauthorized', { status: 401, headers: privateHeaders });
    const album = await getAlbumContent(id, state.drafts);
    return Response.json(album || { error: 'Album tidak ditemukan.' }, {
      status: album ? 200 : 404,
      headers: privateHeaders,
    });
  } catch {
    return Response.json(
      { error: 'Album belum dapat dimuat.' },
      { status: 503, headers: privateHeaders },
    );
  }
}
