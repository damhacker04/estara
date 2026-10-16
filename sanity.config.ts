'use client';

import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { presentationTool } from 'sanity/presentation';
import { resolve } from './src/sanity/preview/resolve';
import { dataset, projectId } from './src/sanity/env';
import { schemaTypes } from './src/sanity/schemaTypes';
import { singletonTypes, structure } from './src/sanity/structure';

export default defineConfig({
  name: 'estara',
  title: `Estara Photography · ${dataset}`,
  projectId,
  dataset,
  basePath: '/studio',
  plugins: [
    structureTool({ title: 'Konten', structure }),
    presentationTool({
      title: 'Preview',
      resolve,
      previewUrl: { initial: '/preview', previewMode: { enable: '/api/draft-mode/enable' } },
    }),
  ],
  schema: { types: schemaTypes },
  document: {
    singletons: [...singletonTypes],
    // UI protection only; API permissions remain governed by Sanity roles.
    actions: (actions, context) =>
      singletonTypes.includes(context.schemaType)
        ? actions.filter(
            ({ action }) => action !== 'delete' && action !== 'duplicate' && action !== 'unpublish',
          )
        : actions,
  },
});
