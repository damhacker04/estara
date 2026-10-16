import { revalidateTag } from 'next/cache';
import { setTimeout } from 'node:timers/promises';
import { handleWebhook } from '@/sanity/webhook/handler';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  return handleWebhook(request, {
    secret: process.env.SANITY_WEBHOOK_SECRET,
    settle: () => setTimeout(3000),
    invalidate: (tag) => revalidateTag(tag, { expire: 0 }),
  });
}
