// These identifiers are public. Never import server credentials into Studio.
export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || 'f8vgb7ax';
export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || 'staging';
export const apiVersion = '2026-10-16';

if (!/^[a-z0-9]+$/.test(projectId)) throw new Error('Sanity project ID tidak valid.');
if (!/^[a-z0-9][a-z0-9_-]{0,63}$/.test(dataset)) {
  throw new Error('Nama dataset Sanity tidak valid.');
}
