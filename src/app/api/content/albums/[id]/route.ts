import { previewState } from '@/sanity/preview/server';
import { getAlbumContent } from '@/sanity/content/server';
import { validAlbumId } from '@/sanity/content/mappers';
import { privateHeaders } from '@/sanity/preview/security';

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!validAlbumId(id))
    return Response.json(
      { error: 'Album tidak ditemukan.' },
      { status: 404, headers: privateHeaders },
    );
  try {
    const album = await getAlbumContent(id, (await previewState()).drafts);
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
