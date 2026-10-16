import { createDataAttribute } from 'next-sanity';
import { dataset, projectId } from '../env';
import { validAlbumId } from '../content/mappers';

export function editAttribute(type: string, id: string, path: string) {
  if (!validAlbumId(id) || id.startsWith('local-')) return undefined;
  return createDataAttribute({
    projectId,
    dataset,
    id,
    type,
    path,
    baseUrl: '/studio',
    workspace: 'estara',
  }).toString();
}

export function itemPath(field: string, key: string) {
  return `${field}[_key==${JSON.stringify(key)}]`;
}
