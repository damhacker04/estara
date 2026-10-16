import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { loadEnvFile } from 'node:process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { getCliClient } from 'sanity/cli';
import { encodeSignatureHeader, SIGNATURE_HEADER_NAME } from '@sanity/webhook';
import { assertTarget } from '../migration/plan';

// Only a local production-mode server and a new, isolated staging QA document.
async function main() {
  if (process.env.ESTARA_WEBHOOK_APPLY !== '1')
    throw new Error('Set ESTARA_WEBHOOK_APPLY=1 to run the temporary staging mutation test.');
  loadEnvFile('.env.local');
  const client = getCliClient({ apiVersion: '2026-10-16' }).withConfig({
    useCdn: false,
    perspective: 'raw',
  });
  assertTarget(client.config());
  const secret = process.env.SANITY_WEBHOOK_SECRET;
  assert.ok(secret && secret.length >= 32);
  const origin = 'http://127.0.0.1:3001';
  const id = `qa-webhook-${randomUUID()}`;
  const read = () => fetch(`${origin}/api/content/albums/${id}`);
  async function notify(operation: string, valid = true) {
    const body = JSON.stringify({
      version: 1,
      projectId: 'f8vgb7ax',
      dataset: 'staging',
      _id: id,
      _type: 'album',
      operation,
    });
    return fetch(`${origin}/api/sanity/revalidate`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        [SIGNATURE_HEADER_NAME]: valid
          ? await encodeSignatureHeader(body, Date.now(), secret!)
          : 'invalid',
      },
      body,
    });
  }
  mkdirSync('.sanity/verification', { recursive: true });
  writeFileSync('.sanity/verification/webhook-qa.json', JSON.stringify({ id, cleaned: false }));
  try {
    assert.equal((await read()).status, 404);
    const asset = await client.fetch<string>('*[_type == "sanity.imageAsset"][0]._id');
    assert.ok(asset);
    const photo = {
      _type: 'image',
      _key: 'qa',
      asset: { _type: 'reference', _ref: asset },
      alt: 'Foto contoh pengujian sementara',
    };
    await client.create({
      _id: id,
      _type: 'album',
      title: 'Webhook QA A',
      slug: { _type: 'slug', current: id },
      category: 'Pengujian',
      isActive: true,
      coverImage: photo,
      photos: [photo],
    });
    assert.equal((await notify('create')).status, 200);
    assert.equal((await (await read()).json()).title, 'Webhook QA A');
    await client.patch(id).set({ title: 'Webhook QA B' }).commit();
    assert.equal((await notify('update', false)).status, 401);
    assert.equal(
      (await (await read()).json()).title,
      'Webhook QA A',
      'Cache must remain unchanged before a valid webhook',
    );
    assert.equal((await notify('update')).status, 200);
    assert.equal((await (await read()).json()).title, 'Webhook QA B');
    assert.equal((await notify('update')).status, 200);
    await client.delete(id);
    assert.equal((await notify('delete')).status, 200);
    assert.equal((await read()).status, 404);
    console.log(
      'PASS: create/update/delete, persisted cache, invalid signature, repeat delivery and anonymous published reads.',
    );
  } finally {
    await client.delete(id);
    assert.equal(await client.fetch('count(*[_id == $id])', { id }), 0);
    await notify('delete');
    writeFileSync('.sanity/verification/webhook-qa.json', JSON.stringify({ id, cleaned: true }));
    console.log('Temporary QA document removed. Existing content unchanged.');
  }
}
main().catch((error: unknown) => {
  console.error(
    error instanceof assert.AssertionError
      ? error.message
      : 'Webhook smoke failed; check local server, CLI access and server secret.',
  );
  process.exitCode = 1;
});
