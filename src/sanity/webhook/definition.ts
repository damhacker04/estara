import { dataset, projectId } from '../env';
import { webhookTypes } from './event';

// before() preserves document identity for delete/unpublish events.
export const webhookFilter = `sanity::projectId() == ${JSON.stringify(projectId)} && sanity::dataset() == "staging" && coalesce(after()._type, before()._type) in ${JSON.stringify(webhookTypes)} && !(coalesce(after()._id, before()._id) in path("drafts.**")) && !(coalesce(after()._id, before()._id) in path("versions.**"))`;
export const webhookProjection = `{
  "version": 1,
  "projectId": sanity::projectId(),
  "dataset": sanity::dataset(),
  "_id": coalesce(after()._id, before()._id),
  "_type": coalesce(after()._type, before()._type),
  "operation": delta::operation()
}`;

export const stagingWebhook = {
  type: 'document',
  name: 'Estara staging — revalidasi konten',
  url: 'https://estara-staging.vercel.app/api/sanity/revalidate',
  dataset,
  apiVersion: 'v2021-03-25',
  httpMethod: 'POST',
  includeDrafts: false,
  includeAllVersions: false,
  isDisabledByUser: true,
  rule: {
    on: ['create', 'update', 'delete'],
    filter: webhookFilter,
    projection: webhookProjection,
  },
};
