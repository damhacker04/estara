import { isValidSignature, SIGNATURE_HEADER_NAME } from '@sanity/webhook';
import { dataset } from '../env';
import { eventTags, parseContentEvent } from './event';

export const maxWebhookBytes = 8192;
const headers = {
  'Cache-Control': 'private, no-store, max-age=0',
  'X-Robots-Tag': 'noindex, nofollow',
};
const reply = (status: number, body: Record<string, unknown>) =>
  Response.json(body, { status, headers });

class BodyTooLarge extends Error {}
async function readBody(request: Request) {
  if (Number(request.headers.get('content-length')) > maxWebhookBytes) throw new BodyTooLarge();
  const reader = request.body?.getReader();
  if (!reader) return '';
  let size = 0;
  const chunks: Uint8Array[] = [];
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxWebhookBytes) {
        await reader.cancel();
        throw new BodyTooLarge();
      }
      chunks.push(value);
    }
    return Buffer.concat(chunks).toString('utf8');
  } finally {
    reader.releaseLock();
  }
}

export interface WebhookDependencies {
  secret?: string;
  invalidate: (tag: string) => void;
  settle: () => Promise<void>;
}

export async function handleWebhook(request: Request, dependencies: WebhookDependencies) {
  if (request.method !== 'POST') return reply(405, { error: 'Method not allowed' });
  const secret = dependencies.secret?.trim();
  if (dataset !== 'staging' || !secret || secret.length < 32)
    return reply(503, { error: 'Webhook not configured' });
  const signature = request.headers.get(SIGNATURE_HEADER_NAME);
  if (!signature || signature.length > 256) return reply(401, { error: 'Invalid signature' });
  if (
    request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json'
  )
    return reply(415, { error: 'JSON required' });
  let raw: string;
  try {
    raw = await readBody(request);
  } catch (error) {
    return reply(error instanceof BodyTooLarge ? 413 : 400, { error: 'Invalid body' });
  }
  try {
    if (!(await isValidSignature(raw, signature, secret)))
      return reply(401, { error: 'Invalid signature' });
  } catch {
    return reply(401, { error: 'Invalid signature' });
  }
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return reply(400, { error: 'Invalid JSON' });
  }
  const event = parseContentEvent(value);
  if (!event) return reply(400, { error: 'Unsupported content event' });
  try {
    // Match next-sanity's consistency delay before letting a cache miss query Content Lake.
    await dependencies.settle();
    const tags = eventTags(event);
    for (const tag of tags) dependencies.invalidate(tag);
    // Repeated/out-of-order deliveries only expire caches; no content is written.
    return reply(200, { revalidated: true, count: tags.length });
  } catch {
    // A non-2xx response permits Sanity delivery retries; never echo secret/body.
    return reply(503, { error: 'Revalidation unavailable' });
  }
}
