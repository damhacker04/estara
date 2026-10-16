import { draftMode } from 'next/headers';
import { privateHeaders, sameOriginRequest } from '@/sanity/preview/security';

export async function POST(request: Request) {
  if (!sameOriginRequest(request))
    return new Response('Forbidden', { status: 403, headers: privateHeaders });
  (await draftMode()).disable();
  return new Response(null, { status: 303, headers: { ...privateHeaders, Location: '/' } });
}
