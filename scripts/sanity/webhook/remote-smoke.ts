import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { setTimeout } from 'node:timers/promises';
import { getCliClient } from 'sanity/cli';
import { assertTarget } from '../migration/plan';
import { stagingWebhook } from '../../../src/sanity/webhook/definition';

type Message = {
  id: string;
  payload: string;
  resultCode?: number;
  status: string;
  failureCount: number;
  attempts?: { resultCode: number; resultBody: string }[];
};

async function main() {
  assert.equal(process.env.ESTARA_WEBHOOK_APPLY, '1', 'Set ESTARA_WEBHOOK_APPLY=1');
  const client = getCliClient({ apiVersion: '2026-10-16' }).withConfig({
    useCdn: false,
    perspective: 'raw',
    timeout: 15000,
  });
  assertTarget(client.config());
  const management = client.withConfig({ apiVersion: '2025-08-04', useProjectHostname: false });
  const hookPath = '/hooks/projects/f8vgb7ax/iU09j72yf79jWbWF';
  const hook = await management.request<typeof stagingWebhook & { isDisabled: boolean }>({
    url: hookPath,
  });
  assert.equal(hook.url, stagingWebhook.url);
  assert.equal(hook.dataset, 'staging');
  assert.equal(hook.isDisabledByUser, false);
  assert.equal(hook.isDisabled, false);
  assert.deepEqual(hook.rule, stagingWebhook.rule);
  assert.equal(hook.includeDrafts, false);
  console.log('Active staging webhook and exact filter/projection verified.');

  const id = `qa-webhook-remote-${randomUUID()}`;
  const draftId = `drafts.${id}`;
  const reportPath = '.sanity/verification/webhook-remote.json';
  const report = {
    id,
    hookId: 'iU09j72yf79jWbWF',
    startedAt: new Date().toISOString(),
    cleaned: false,
    steps: [] as object[],
  };
  mkdirSync('.sanity/verification', { recursive: true });
  const save = () => writeFileSync(reportPath, JSON.stringify(report, null, 2));
  save();
  // Snapshot revisions of all existing content/assets to prove they were not edited.
  const baseline = await client.fetch<{ _id: string; _rev: string }[]>(
    '*[] | order(_id){_id,_rev}',
  );
  const read = async () => {
    const response = await fetch(`https://estara-staging.vercel.app/api/content/albums/${id}`, {
      redirect: 'error',
      signal: AbortSignal.timeout(15000),
    });
    return { status: response.status, body: await response.json() };
  };
  const messages = () => management.request<Message[]>({ url: `${hookPath}/messages` });
  const payload = (message: Message): { _id?: string; operation?: string } => {
    try {
      return JSON.parse(message.payload);
    } catch {
      return {};
    }
  };
  async function waitForDelivery(operation: string, started: number) {
    const deadline = Date.now() + 90000;
    while (Date.now() < deadline) {
      const entries = await messages();
      const message = entries.find(
        (entry) => payload(entry)._id === id && payload(entry).operation === operation,
      );
      const attempt = message?.attempts?.find((entry) => entry.resultCode === 200);
      if (message && (message.resultCode === 200 || attempt)) {
        const result = {
          operation,
          messageId: message.id,
          status: message.status,
          resultCode: 200,
          failures: message.failureCount,
          elapsedMs: Date.now() - started,
        };
        report.steps.push(result);
        save();
        console.log(JSON.stringify(result));
        return;
      }
      await setTimeout(3000);
    }
    throw new Error(`No successful Sanity delivery for ${operation} within 90 seconds.`);
  }
  async function expectPublic(status: number, title?: string) {
    const value = await read();
    assert.equal(value.status, status);
    if (title) assert.equal(value.body.title, title);
    report.steps.push({ publicStatus: status, title });
    save();
  }
  try {
    await expectPublic(404);
    const asset = await client.fetch<string>('*[_type == "sanity.imageAsset"][0]._id');
    assert.ok(asset);
    const photo = {
      _type: 'image',
      _key: 'qa',
      asset: { _type: 'reference', _ref: asset },
      alt: 'Foto contoh untuk uji webhook sementara',
    };
    const document = {
      _id: id,
      _type: 'album',
      title: 'Webhook remote QA A',
      slug: { _type: 'slug', current: id },
      category: 'Pengujian sementara',
      isActive: true,
      coverImage: photo,
      photos: [photo],
    };
    await client.create({ ...document, _id: draftId });
    await setTimeout(5000);
    await expectPublic(404);
    assert.ok(!(await messages()).some((entry) => payload(entry)._id === draftId));
    report.steps.push({ draftHidden: true });
    save();

    let started = Date.now();
    await client.transaction().create(document).delete(draftId).commit();
    await waitForDelivery('create', started);
    await expectPublic(200, 'Webhook remote QA A');

    started = Date.now();
    await client.patch(id).set({ title: 'Webhook remote QA B' }).commit();
    await waitForDelivery('update', started);
    await expectPublic(200, 'Webhook remote QA B');

    started = Date.now();
    await client.delete(id);
    await waitForDelivery('delete', started);
    await expectPublic(404);
    assert.ok(!(await messages()).some((entry) => payload(entry)._id === draftId));
    console.log(
      'PASS: actual Sanity delivery create/update/delete, public reads, and draft isolation. No manual webhook POSTs.',
    );
  } finally {
    // Only remove this run's UUIDs; never touch pre-existing content.
    const remaining = await client.fetch<string[]>('*[_id in $ids]._id', { ids: [id, draftId] });
    if (remaining.length) {
      const cleanup = client.transaction();
      for (const remainingId of remaining) cleanup.delete(remainingId);
      await cleanup.commit();
    }
    assert.equal(await client.fetch('count(*[_id in $ids])', { ids: [id, draftId] }), 0);
    report.cleaned = true;
    save();
    const after = await client.fetch<{ _id: string; _rev: string }[]>('*[] | order(_id){_id,_rev}');
    assert.deepEqual(
      after,
      baseline,
      'Existing dataset revisions changed during test; review concurrent edits.',
    );
    console.log('Cleanup verified; all pre-existing document and asset revisions unchanged.');
  }
}

main().catch((error: unknown) => {
  // Do not print client error objects, which can contain authentication headers.
  console.error(
    error instanceof assert.AssertionError
      ? error.message
      : error instanceof Error && /^(No successful|Existing dataset)/.test(error.message)
        ? error.message
        : 'Remote webhook test failed. Inspect configuration and sanitized delivery logs.',
  );
  process.exitCode = 1;
});
