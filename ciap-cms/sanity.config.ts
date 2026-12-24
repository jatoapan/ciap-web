import { esESLocale } from '@sanity/locale-es-es';
import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { dataset, projectId } from './project';
import { schemaTypes, singletons } from './schemas';
import { structure } from './structure';

/** Editor para personas sin perfil técnico: en español y sin las funciones que el club no usa. */
export default defineConfig({
  name: 'ciap',
  title: 'CIAP',
  projectId,
  dataset,
  plugins: [structureTool({ title: 'Contenido', structure }), esESLocale()],
  i18n: { locales: (all) => all.filter(({ id }) => id === 'es-ES') },
  schema: { types: schemaTypes },
  document: { singletons, comments: { enabled: false } },
  tasks: { enabled: false },
  releases: { enabled: false },
  scheduledDrafts: { enabled: false },
  announcements: { enabled: false },
});
