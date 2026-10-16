import { loadEnvFile } from 'node:process';
import { getCliClient } from 'sanity/cli';
import { stagingWebhook } from '../../../src/sanity/webhook/definition';
import { assertTarget } from '../migration/plan';

async function main() {
  loadEnvFile('.env.local');
  const projectClient = getCliClient({ apiVersion: '2025-08-04' });
  assertTarget(projectClient.config());
  const client = projectClient.withConfig({ useProjectHostname: false });
  const url = '/hooks/projects/f8vgb7ax';
  const hooks = await client.request<
    { id: string; name: string; url: string; isDisabled: boolean; isDisabledByUser: boolean }[]
  >({ url });
  console.log('Webhook inventory read successfully.');
  const existing = hooks.find(
    (hook) => hook.url === stagingWebhook.url || hook.name === stagingWebhook.name,
  );
  if (existing) {
    console.log(
      JSON.stringify({
        existing: true,
        id: existing.id,
        name: existing.name,
        url: existing.url,
        disabled: existing.isDisabled,
        disabledByUser: existing.isDisabledByUser,
      }),
    );
    return; // Never overwrite another configuration or rotate its secret implicitly.
  }
  if (process.env.ESTARA_WEBHOOK_APPLY !== '1') {
    console.log(JSON.stringify(stagingWebhook, null, 2));
    return;
  }
  const secret = process.env.SANITY_WEBHOOK_SECRET?.trim();
  if (!secret || secret.length < 32)
    throw new Error('Server webhook secret is missing or too short.');
  const created = await client.request<{ id: string; isDisabled: boolean }>({
    url,
    method: 'POST',
    body: { ...stagingWebhook, secret },
  });
  await client.request({
    url: `${url}/${created.id}`,
    method: 'PATCH',
    body: { isDisabledByUser: true },
  });
  const verified = await client.request<{ isDisabledByUser: boolean }>({
    url: `${url}/${created.id}`,
  });
  if (!verified.isDisabledByUser) throw new Error('Webhook disable verification failed.');
  console.log(
    JSON.stringify({
      created: true,
      id: created.id,
      disabledByUser: verified.isDisabledByUser,
      url: stagingWebhook.url,
    }),
  );
}
main().catch((error: unknown) => {
  if (error && typeof error === 'object' && 'statusCode' in error)
    console.error('HTTP status:', Number(error.statusCode));
  console.error(
    'Webhook preparation failed. Check CLI permissions and configuration; credentials are not logged.',
  );
  process.exitCode = 1;
});
