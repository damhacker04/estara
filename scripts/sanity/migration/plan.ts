import { isDeepStrictEqual } from 'node:util';
import { migrationTarget, type ContentDocument } from './content';

export type StoredDocument = ContentDocument & { _rev: string };
export type PlannedChange =
  | { kind: 'create'; document: ContentDocument }
  | { kind: 'patch'; id: string; revision: string; set: Record<string, unknown> };

export function assertTarget(config: { projectId?: string; dataset?: string }) {
  if (
    config.projectId !== migrationTarget.projectId ||
    config.dataset !== migrationTarget.dataset
  ) {
    throw new Error(
      'Migration is restricted to f8vgb7ax / staging. No writes allowed to this target.',
    );
  }
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

export function planChanges(
  desired: ContentDocument[],
  existing: StoredDocument[],
): PlannedChange[] {
  const changes: PlannedChange[] = [];
  for (const document of desired) {
    if (!document._id.startsWith('drafts.'))
      throw new Error('Only draft document IDs are allowed.');
    const publishedId = document._id.slice('drafts.'.length);
    if (existing.some((item) => item._id === publishedId)) {
      throw new Error(`Published document already exists: ${publishedId}. Review manually.`);
    }
    const current = existing.find((item) => item._id === document._id);
    if (!current) {
      changes.push({ kind: 'create', document });
      continue;
    }
    const set: Record<string, unknown> = {};
    function compare(
      wanted: Record<string, unknown>,
      stored: Record<string, unknown>,
      prefix = '',
    ) {
      for (const [key, value] of Object.entries(wanted)) {
        const path = prefix ? `${prefix}.${key}` : key;
        if (!(key in stored)) set[path] = value;
        else if (isObject(value) && isObject(stored[key])) compare(value, stored[key], path);
        else if (!isDeepStrictEqual(value, stored[key])) {
          throw new Error(
            `Existing content differs at ${document._id}.${path}; refusing to overwrite.`,
          );
        }
      }
    }
    compare(document, current);
    if (Object.keys(set).length)
      changes.push({ kind: 'patch', id: current._id, revision: current._rev, set });
  }
  return changes;
}

export function verifyReferences(documents: ContentDocument[], assetIds: Set<string>) {
  const byPublishedId = new Map(documents.map((doc) => [doc._id.replace(/^drafts\./, ''), doc]));
  function visit(value: unknown) {
    if (Array.isArray(value)) {
      const keys = value.map((item) => (isObject(item) ? item._key : undefined));
      if (
        keys.some((key) => typeof key !== 'string' || !key) ||
        new Set(keys).size !== keys.length
      ) {
        throw new Error('Every migration array item must have a unique stable _key.');
      }
      value.forEach(visit);
    } else if (isObject(value)) {
      if (value._type === 'reference') {
        const ref = String(value._ref);
        if (!assetIds.has(ref)) {
          const target = byPublishedId.get(ref);
          if (
            !target ||
            value._weak !== true ||
            !isObject(value._strengthenOnPublish) ||
            value._strengthenOnPublish.type !== target._type
          ) {
            throw new Error(`Invalid draft reference: ${ref}`);
          }
        }
      }
      Object.values(value).forEach(visit);
    }
  }
  documents.forEach(visit);
  for (const doc of documents) {
    if (doc._type === 'testimonial' && doc.isSample !== true)
      throw new Error('Dummy reviews must remain samples.');
    if (doc._type === 'album' && ('info' in doc || 'shootDate' in doc || 'campus' in doc)) {
      throw new Error('Illustrative albums must not claim verified session metadata.');
    }
  }
}
