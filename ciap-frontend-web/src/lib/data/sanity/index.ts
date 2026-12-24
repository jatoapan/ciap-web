/** Lectura del CMS. Si falla, la compilación se detiene y sigue en línea la versión anterior. */
import { SANITY_API_VERSION, SANITY_DATASET, SANITY_PROJECT_ID } from 'astro:env/server';
import { createClient } from '@sanity/client';
import type { Content } from '../content';
import { adaptContent, type RawContent } from './adapter';
import { mixContent } from './mix';
import { contentQuery } from './query';

function fetchRaw() {
  const client = createClient({
    projectId: SANITY_PROJECT_ID ?? '',
    dataset: SANITY_DATASET,
    apiVersion: SANITY_API_VERSION,
    perspective: 'published',
    useCdn: false,
    maxRetries: 2,
  });
  return client.fetch<RawContent>(contentQuery);
}

export const loadSanity = async (): Promise<Content> => adaptContent(await fetchRaw());

/** Lo publicado en Sanity, con ejemplos en las secciones que siguen vacías. */
export async function loadMixed(mocks: Content): Promise<Content> {
  const { content, pending } = mixContent(await fetchRaw(), mocks, new Date());
  if (pending.length > 0) console.info(`Secciones con datos de ejemplo: ${pending.join(', ')}.`);
  return content;
}
