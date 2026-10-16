import { createHash } from 'node:crypto';
import { mkdir, readFile, realpath, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { basename, relative, resolve } from 'node:path';
import { getCliClient } from 'sanity/cli';
import { assetPaths, buildDocuments, migrationTarget } from './content';
import { assertTarget, planChanges, type StoredDocument } from './plan';
import { validatePayload, type AssetMetadata } from './validate';

const require = createRequire(resolve('package.json'));
// Use the image decoder already installed for Next, without adding dependencies.
const sharp = createRequire(require.resolve('next/package.json'))('sharp') as (input: Buffer) => {
  metadata(): Promise<{ format?: string; width?: number; height?: number }>;
};

async function readAssets() {
  const publicRoot = await realpath(resolve('public'));
  return Promise.all(
    assetPaths.map(async (source) => {
      const file = await realpath(resolve(publicRoot, `.${source}`));
      const within = relative(publicRoot, file);
      if (within.startsWith('..') || within.includes(':'))
        throw new Error('Asset outside public directory.');
      const bytes = await readFile(file);
      const metadata = await sharp(bytes).metadata();
      if (
        !['jpeg', 'png', 'webp', 'avif'].includes(metadata.format || '') ||
        !metadata.width ||
        !metadata.height ||
        bytes.length > 5_000_000
      ) {
        throw new Error(`Unsupported or oversized image: ${source}`);
      }
      const sha1hash = createHash('sha1').update(bytes).digest('hex');
      const extension = metadata.format === 'jpeg' ? 'jpg' : metadata.format;
      return {
        source,
        bytes,
        sha1hash,
        _id: `image-${sha1hash}-${metadata.width}x${metadata.height}-${extension}`,
        size: bytes.length,
        mimeType: `image/${metadata.format}`,
      };
    }),
  );
}

async function main() {
  const args = process.argv.slice(2);
  if (
    args.some((arg) => !['--offline', '--apply'].includes(arg)) ||
    (args.includes('--offline') && args.includes('--apply'))
  ) {
    throw new Error('Usage: run.ts [--offline | --apply]. Default: remote dry-run.');
  }
  const localAssets = await readAssets();
  const initialIds = Object.fromEntries(localAssets.map((asset) => [asset.source, asset._id]));
  const desired = buildDocuments(initialIds);
  const warnings = await validatePayload(desired, localAssets);
  console.log(
    JSON.stringify(
      {
        target: migrationTarget,
        documents: desired.length,
        uniqueAssets: localAssets.length,
        sampleTestimonials: desired.filter(
          (doc) => doc._type === 'testimonial' && doc.isSample === true,
        ).length,
        warnings,
      },
      null,
      2,
    ),
  );
  if (args.includes('--offline')) return;

  const client = getCliClient({ apiVersion: '2026-10-16' }).withConfig({
    useCdn: false,
    perspective: 'raw',
  });
  assertTarget(client.config());
  if (!client.config().token)
    throw new Error(
      'Run with Sanity CLI --with-user-token after logging in to the Estara account.',
    );
  // Keep this one-time seed bounded. A large/non-empty future dataset needs a new migration review.
  const count = await client.fetch<number>('count(*[!(_type match "system.*")])');
  if (count > 1000) throw new Error('Dataset has grown beyond this initial migration scope.');
  const snapshot = await client.fetch<StoredDocument[]>('*[!(_type match "system.*")]');
  const content = snapshot.filter((doc) => !doc._type.startsWith('sanity.'));
  for (const doc of desired) {
    const slug = doc.slug as { current: string } | undefined;
    if (
      slug &&
      content.some(
        (other) =>
          other._type === doc._type &&
          other._id !== doc._id &&
          (other.slug as { current?: string } | undefined)?.current === slug.current,
      )
    ) {
      throw new Error(`Slug collision for ${doc._id}; review existing content.`);
    }
  }
  let changes = planChanges(desired, content);
  const existingIds = new Set(snapshot.map((doc) => doc._id));
  const missingAssets = localAssets.filter((asset) => !existingIds.has(asset._id));
  console.log(
    JSON.stringify(
      {
        mode: args.includes('--apply') ? 'apply' : 'dry-run',
        create: changes.filter((c) => c.kind === 'create').length,
        fillMissingFields: changes.filter((c) => c.kind === 'patch').length,
        upload: missingAssets.length,
        unchanged: desired.length - changes.length,
      },
      null,
      2,
    ),
  );
  if (!args.includes('--apply')) return;
  if (!changes.length && !missingAssets.length) {
    console.log('No changes needed.');
    return;
  }

  const reportDir = resolve('.sanity/migration', new Date().toISOString().replace(/[:.]/g, '-'));
  await mkdir(reportDir, { recursive: true });
  // Local ignored backup written before the first remote mutation. Never stores credentials.
  await writeFile(
    resolve(reportDir, 'before.ndjson'),
    snapshot.map((doc) => JSON.stringify(doc)).join('\n') + '\n',
    { mode: 0o600 },
  );
  const assetIds = { ...initialIds };
  const metadata: AssetMetadata[] = localAssets.map(({ _id, size, mimeType }) => ({
    _id,
    size,
    mimeType,
  }));
  for (const asset of missingAssets) {
    const uploaded = await client.assets.upload('image', asset.bytes, {
      filename: basename(asset.source),
      contentType: asset.mimeType,
    });
    if (uploaded._id !== asset._id)
      throw new Error(`Unexpected asset identity for ${asset.source}; no content written.`);
    assetIds[asset.source] = uploaded._id;
    console.log(`Uploaded ${asset.source}`);
  }
  const finalDocuments = buildDocuments(assetIds);
  await validatePayload(finalDocuments, metadata);
  // Re-read immediately before writing; revision guards reject concurrent edits.
  const latest = await client.fetch<StoredDocument[]>('*[_type in $types]', {
    types: [...new Set(desired.map((doc) => doc._type))],
  });
  changes = planChanges(finalDocuments, latest);
  let transaction = client.transaction();
  for (const change of changes) {
    if (change.kind === 'create') transaction = transaction.create(change.document);
    else
      transaction = transaction.patch(change.id, (patch) =>
        patch.ifRevisionId(change.revision).set(change.set),
      );
  }
  const result = changes.length
    ? await transaction.commit({ visibility: 'sync', tag: 'estara.initial-staging-migration' })
    : null;
  const after = await client.fetch<StoredDocument[]>('*[_id in $ids]', {
    ids: finalDocuments.map((doc) => doc._id),
  });
  if (after.length !== finalDocuments.length || planChanges(finalDocuments, after).length)
    throw new Error('Post-write verification failed. Review local backup/report.');
  const finalWarnings = await validatePayload(after, metadata);
  const report = {
    target: migrationTarget,
    transactionId: result?.transactionId,
    documentCount: after.length,
    assetCount: localAssets.length,
    uploaded: missingAssets.length,
    warnings: finalWarnings,
    documentIds: after.map((doc) => doc._id),
    assetIds,
  };
  await writeFile(
    resolve(reportDir, 'after.ndjson'),
    after.map((doc) => JSON.stringify(doc)).join('\n') + '\n',
    { mode: 0o600 },
  );
  await writeFile(resolve(reportDir, 'report.json'), JSON.stringify(report, null, 2), {
    mode: 0o600,
  });
  console.log(`Verified ${after.length} drafts. Backup/report: ${reportDir}`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : 'Migration failed.');
  process.exitCode = 1;
});
