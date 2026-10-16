import { getSiteContent } from '@/sanity/content/server';
import { previewState } from '@/sanity/preview/server';
import { privateHeaders } from '@/sanity/preview/security';

export async function GET() {
  const { enabled, drafts } = await previewState();
  if (!enabled) return new Response('Unauthorized', { status: 401, headers: privateHeaders });
  try {
    return Response.json(await getSiteContent(drafts), { headers: privateHeaders });
  } catch {
    return Response.json(
      { error: 'Preview About dan pengaturan belum dapat diperbarui.' },
      { status: 503, headers: privateHeaders },
    );
  }
}
