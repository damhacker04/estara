import 'server-only';
import { cookies, draftMode } from 'next/headers';

export async function previewState(requested: boolean) {
  if (!requested) return { enabled: false, drafts: false };
  const enabled = (await draftMode()).isEnabled;
  // Perspective alone never grants access: Next's authenticated draft cookie is required.
  const perspective = (await cookies()).get('sanity-preview-perspective')?.value;
  return { enabled, drafts: enabled && (!perspective || perspective === 'drafts') };
}
