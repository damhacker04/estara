import { createClient, type SanityClient } from '@sanity/client';
import { validateDocument } from '@sanity/validation';
import { createSchema, type SanityDocument } from 'sanity';
import { schemaTypes } from '../../../src/sanity/schemaTypes';
import { migrationTarget, type ContentDocument } from './content';
import { verifyReferences } from './plan';

export type AssetMetadata = { _id: string; size: number; mimeType: string };
const schema = createSchema({ name: 'estara-migration', types: schemaTypes });

export function isExpectedSeoWarning(id: string, path: string, message: string) {
  return (
    id === 'drafts.siteSettings' &&
    ((path === 'seo.title' && message === 'Target editorial judul SEO: 50–60 karakter.') ||
      (path === 'seo.description' &&
        message === 'Target editorial deskripsi SEO: 140–160 karakter.'))
  );
}

// Validate the complete proposed transaction, including not-yet-written assets
// and referenced drafts. Unexpected network lookups fail closed.
export async function validatePayload(documents: ContentDocument[], assets: AssetMetadata[]) {
  const assetMap = new Map(assets.map((asset) => [asset._id, asset]));
  verifyReferences(documents, new Set(assetMap.keys()));
  const base = createClient({ ...migrationTarget, apiVersion: '2026-10-16', useCdn: false });
  const client: SanityClient = new Proxy(base, {
    get(target, property) {
      if (property === 'withConfig') return () => client;
      if (property === 'fetch')
        return async (
          query: string,
          params: {
            id?: string;
            ids?: string[];
            docType?: string;
            published?: string;
            slug?: string;
          },
        ) => {
          if (query === '*[_type == "sanity.imageAsset" && _id == $id][0]{size, mimeType}') {
            return assetMap.get(params.id || '') || null;
          }
          if (
            query ===
            '!defined(*[_type == $docType && !sanity::versionOf($published) && slug.current == $slug][0]._id)'
          ) {
            return !documents.some(
              (doc) =>
                doc._type === params.docType &&
                doc._id.replace(/^drafts\./, '') !== params.published &&
                (doc.slug as { current?: string } | undefined)?.current === params.slug,
            );
          }
          if (query === '*[_type == "campus" && _id in $ids && !defined(logo.asset._ref)].name') {
            return (params.ids || []).filter(
              (id) =>
                !documents.some(
                  (doc) => doc._id === `drafts.${id}` && doc._type === 'campus' && doc.logo,
                ),
            );
          }
          throw new Error(`Unexpected migration validator query: ${query}`);
        };
      return Reflect.get(target, property);
    },
  });
  const warnings: { id: string; path: string; message: string }[] = [];
  for (const doc of documents) {
    const result = await validateDocument({
      schema,
      client,
      document: {
        ...doc,
        _rev: 'migration',
        _createdAt: '2026-10-16T00:00:00Z',
        _updatedAt: '2026-10-16T00:00:00Z',
      } as SanityDocument,
      getDocumentExists: async ({ id }) =>
        assetMap.has(id) ||
        documents.some((item) => item._id === id || item._id === `drafts.${id}`),
    });
    for (const marker of result.markers) {
      const detail = {
        id: doc._id,
        path: marker.path.map(String).join('.'),
        message: marker.message,
      };
      // The headless SDK may report object validation failures as warnings.
      // Fail closed on every marker except these two reviewed editorial notices.
      if (!isExpectedSeoWarning(detail.id, detail.path, detail.message))
        throw new Error(`Schema validation failed: ${JSON.stringify(detail)}`);
      warnings.push(detail);
    }
  }
  return warnings;
}
