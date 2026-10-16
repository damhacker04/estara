import { validateDocument } from '@sanity/validation';
import { createSchema, type SanityDocument } from 'sanity';
import { getCliClient } from 'sanity/cli';
import { schemaTypes } from '../../../src/sanity/schemaTypes';
import { assertTarget, verifyReferences } from './plan';
import { buildDocuments, assetPaths } from './content';
import { isExpectedSeoWarning } from './validate';

async function main() {
  const client = getCliClient({ apiVersion: '2026-10-16' }).withConfig({
    useCdn: false,
    perspective: 'raw',
  });
  assertTarget(client.config());
  if (!client.config().token) throw new Error('Authenticated CLI session required.');
  const expectedIds = buildDocuments(
    Object.fromEntries(assetPaths.map((path) => [path, 'placeholder'])),
  ).map((doc) => doc._id);
  const documents = await client.fetch<SanityDocument[]>('*[_id in $ids]', { ids: expectedIds });
  const assets = await client.fetch<{ _id: string; size: number; mimeType: string }[]>(
    '*[_type == "sanity.imageAsset"]{_id,size,mimeType}',
  );
  if (documents.length !== expectedIds.length) throw new Error('Missing migrated documents.');
  verifyReferences(documents, new Set(assets.map((asset) => asset._id)));
  const publishedCount = await client.fetch<number>('count(*[_id in $ids])', {
    ids: expectedIds.map((id) => id.replace(/^drafts\./, '')),
  });
  if (publishedCount !== 0)
    throw new Error('Migration documents have been published; review the changed state.');
  const schema = createSchema({ name: 'estara-remote-verification', types: schemaTypes });
  const blockers: { id: string; path: unknown; message: string }[] = [];
  const warnings: { id: string; path: unknown; message: string }[] = [];
  for (const document of documents) {
    const result = await validateDocument({
      schema,
      client,
      document,
      getDocumentExists: async ({ id }) =>
        client.fetch<boolean>('defined(*[_id == $id][0]._id)', { id }),
    });
    for (const marker of result.markers) {
      const detail = { id: document._id, path: marker.path, message: marker.message };
      // Strong references in Studio intentionally block publishing the parent
      // until referenced collections are published. The draft graph is checked above.
      if (marker.code === 'reference.not-published') blockers.push(detail);
      else if (
        !isExpectedSeoWarning(document._id, marker.path.map(String).join('.'), marker.message)
      )
        throw new Error(`Unexpected validation error: ${JSON.stringify(detail)}`);
      else warnings.push(detail);
    }
  }
  const anonymous = client.withConfig({ token: undefined, perspective: 'raw' });
  const exposedDrafts = await anonymous.fetch<number>('count(*[_id in $ids])', {
    ids: expectedIds,
  });
  if (exposedDrafts !== 0)
    throw new Error('Anonymous request unexpectedly returned draft content.');
  console.log(
    JSON.stringify(
      {
        drafts: documents.length,
        assets: assets.length,
        publishedCount,
        anonymousDraftCount: exposedDrafts,
        sampleTestimonials: documents.filter(
          (doc) => doc._type === 'testimonial' && doc.isSample === true,
        ).length,
        expectedPublishBlockerCount: blockers.length,
        documentsAwaitingReferencedPublication: [...new Set(blockers.map((blocker) => blocker.id))],
        warnings,
      },
      null,
      2,
    ),
  );
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : 'Remote verification failed.');
  process.exitCode = 1;
});
