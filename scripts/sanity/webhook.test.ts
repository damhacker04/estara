import assert from 'node:assert/strict';
import test from 'node:test';
import { encodeSignatureHeader, SIGNATURE_HEADER_NAME } from '@sanity/webhook';
import { evaluate, parse } from 'groq-js';
import { handleWebhook, maxWebhookBytes } from '../../src/sanity/webhook/handler';
import { contentCacheOptions, contentTags } from '../../src/sanity/content/cache';
import { webhookFilter, webhookProjection } from '../../src/sanity/webhook/definition';
import { dataset, projectId } from '../../src/sanity/env';

const secret = 'test-only-not-an-environment-secret-123456789';
const event = {
  version: 1,
  projectId,
  dataset,
  _id: 'album-test',
  _type: 'album',
  operation: 'update',
};
const request = (body: string, signature: string, extra: Record<string, string> = {}) =>
  new Request('http://localhost/api/sanity/revalidate', {
    method: 'POST',
    headers: { 'content-type': 'application/json', [SIGNATURE_HEADER_NAME]: signature, ...extra },
    body,
  });
async function signed(value: unknown) {
  const raw = JSON.stringify(value);
  return request(raw, await encodeSignatureHeader(raw, Date.now(), secret));
}
function recorder(configuredSecret: string | undefined = secret) {
  const tags: string[] = [];
  let settled = 0;
  return {
    tags,
    get settled() {
      return settled;
    },
    dependencies: {
      secret: configuredSecret,
      invalidate: (tag: string) => {
        tags.push(tag);
      },
      settle: async () => {
        settled++;
      },
    },
  };
}

test('missing/invalid signatures, wrong secrets and altered raw bodies cannot invalidate caches', async () => {
  const raw = JSON.stringify(event);
  const signature = await encodeSignatureHeader(raw, Date.now(), secret);
  const attempts = [
    request(raw, ''),
    request(raw, 'bad'),
    request(raw + ' ', signature),
    request(raw, await encodeSignatureHeader(raw, Date.now(), 'wrong-secret')),
  ];
  for (const req of attempts) {
    const r = recorder();
    assert.equal((await handleWebhook(req, r.dependencies)).status, 401);
    assert.deepEqual(r.tags, []);
    assert.equal(r.settled, 0);
  }
});

test('signed events invalidate only their dependent content; duplicates and delete are safe', async () => {
  const cases = [
    ['album', 'album-test', [contentTags.home, contentTags.album('album-test')]],
    ['homePage', 'homePage', [contentTags.home]],
    ['aboutPage', 'aboutPage', [contentTags.about]],
    ['testimonial', 'review-test', [contentTags.about]],
    ['campus', 'campus-test', [contentTags.about]],
    ['siteSettings', 'siteSettings', [contentTags.settings]],
  ] as const;
  for (const [_type, _id, expected] of cases)
    for (const operation of ['create', 'update', 'delete']) {
      const r = recorder();
      const req = await signed({ ...event, _type, _id, operation });
      const repeated = req.clone();
      const response = await handleWebhook(req, r.dependencies);
      assert.equal(response.status, 200);
      assert.match(response.headers.get('cache-control')!, /no-store/);
      assert.deepEqual(r.tags, expected);
      assert.equal((await handleWebhook(repeated, r.dependencies)).status, 200);
      assert.deepEqual(r.tags, [...expected, ...expected]);
    }
});

test('signed foreign, draft, release, system, malformed and arbitrary invalidation events are rejected', async () => {
  const changes = [
    { projectId: 'other' },
    { dataset: 'production' },
    { version: 2 },
    { _id: 'drafts.album-test' },
    { _id: 'versions.release.album-test' },
    { _id: '../album' },
    { _type: 'sanity.imageAsset' },
    { _type: 'homePage', _id: 'another-home' },
    { operation: 'publish' },
    { tags: ['everything'] },
    { path: '/' },
    { query: '*[]' },
  ];
  for (const change of changes) {
    const r = recorder();
    assert.equal(
      (await handleWebhook(await signed({ ...event, ...change }), r.dependencies)).status,
      400,
    );
    assert.deepEqual(r.tags, []);
    assert.equal(r.settled, 0);
  }
  for (const value of [null, [], 'album']) {
    assert.equal((await handleWebhook(await signed(value), recorder().dependencies)).status, 400);
  }
});

test('configuration, JSON, method and body limits fail closed; invalidation failure returns retryable status', async () => {
  for (const configuredSecret of ['', 'short'])
    assert.equal(
      (await handleWebhook(await signed(event), recorder(configuredSecret).dependencies)).status,
      503,
    );
  assert.equal(
    (
      await handleWebhook(
        new Request('http://localhost/api/sanity/revalidate'),
        recorder().dependencies,
      )
    ).status,
    405,
  );
  const raw = JSON.stringify(event),
    signature = await encodeSignatureHeader(raw, Date.now(), secret);
  assert.equal(
    (
      await handleWebhook(
        request(raw, signature, { 'content-type': 'text/plain' }),
        recorder().dependencies,
      )
    ).status,
    415,
  );
  const malformed = '{';
  assert.equal(
    (
      await handleWebhook(
        request(malformed, await encodeSignatureHeader(malformed, Date.now(), secret)),
        recorder().dependencies,
      )
    ).status,
    400,
  );
  for (const req of [
    request('x'.repeat(maxWebhookBytes + 1), signature),
    request(raw, signature, { 'content-length': String(maxWebhookBytes + 1) }),
  ]) {
    const r = recorder();
    assert.equal((await handleWebhook(req, r.dependencies)).status, 413);
    assert.deepEqual(r.tags, []);
  }
  assert.equal(
    (
      await handleWebhook(await signed(event), {
        ...recorder().dependencies,
        invalidate: () => {
          throw new Error('Private diagnostic');
        },
      })
    ).status,
    503,
  );
});

test('draft fetches have no cache tags; published caches are scoped and retain timed fallback', () => {
  assert.deepEqual(contentCacheOptions(true, [contentTags.home]), { cache: 'no-store' });
  assert.deepEqual(contentCacheOptions(false, [contentTags.home]), {
    cache: 'force-cache',
    next: { revalidate: 30, tags: [contentTags.home] },
  });
  assert.match(contentTags.home, new RegExp(`^sanity:${projectId}:staging:published:`));
});

test('actual GROQ filter/projection handles publish, edits and unpublish using before/after', async () => {
  const filter = parse(webhookFilter, { mode: 'delta' });
  const projection = parse(webhookProjection, { mode: 'delta' });
  const doc = { _id: 'album-test', _type: 'album' };
  for (const [before, after, operation] of [
    [null, doc, 'create'],
    [doc, { ...doc, title: 'new' }, 'update'],
    [doc, null, 'delete'],
  ] as const) {
    const context = { before, after, root: after || before, sanity: { projectId, dataset } };
    assert.equal(await (await evaluate(filter, context)).get(), true);
    assert.deepEqual(await (await evaluate(projection, context)).get(), { ...event, operation });
  }
  for (const _id of ['drafts.album-test', 'versions.release.album-test'])
    assert.equal(
      await (
        await evaluate(filter, {
          after: { ...doc, _id },
          before: null,
          sanity: { projectId, dataset },
        })
      ).get(),
      false,
    );
  assert.equal(
    await (
      await evaluate(filter, {
        after: doc,
        before: null,
        sanity: { projectId, dataset: 'production' },
      })
    ).get(),
    false,
  );
});
