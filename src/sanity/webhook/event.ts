import { contentTags } from '../content/cache';
import { validAlbumId } from '../content/mappers';
import { dataset, projectId } from '../env';

export const webhookTypes = [
  'homePage',
  'aboutPage',
  'siteSettings',
  'album',
  'testimonial',
  'campus',
] as const;
type ContentType = (typeof webhookTypes)[number];
export interface ContentEvent {
  version: 1;
  projectId: string;
  dataset: string;
  _id: string;
  _type: ContentType;
  operation: 'create' | 'update' | 'delete';
}

export function parseContentEvent(value: unknown): ContentEvent | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const event = value as Record<string, unknown>;
  const fields = ['version', 'projectId', 'dataset', '_id', '_type', 'operation'];
  if (Object.keys(event).some((key) => !fields.includes(key))) return null;
  if (event.version !== 1 || event.projectId !== projectId || event.dataset !== dataset)
    return null;
  if (typeof event._id !== 'string' || !validAlbumId(event._id)) return null;
  if (!webhookTypes.includes(event._type as ContentType)) return null;
  if (!['create', 'update', 'delete'].includes(String(event.operation))) return null;
  if (
    ['homePage', 'aboutPage', 'siteSettings'].includes(String(event._type)) &&
    event._id !== event._type
  )
    return null;
  return event as unknown as ContentEvent;
}

export function eventTags(event: ContentEvent): string[] {
  switch (event._type) {
    case 'homePage':
      return [contentTags.home];
    case 'album':
      return [contentTags.home, contentTags.album(event._id)];
    case 'aboutPage':
    case 'testimonial':
    case 'campus':
      return [contentTags.about];
    case 'siteSettings':
      return [contentTags.settings];
  }
}
