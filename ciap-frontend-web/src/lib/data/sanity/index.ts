/** Lectura del CMS. Si falla, la compilación se detiene y sigue en línea la versión anterior. */
import { SANITY_API_VERSION, SANITY_DATASET, SANITY_PROJECT_ID } from 'astro:env/server';
import { createClient } from '@sanity/client';
import type { Content } from '../content';
import { adaptContent, type RawContent } from './adapter';
import { contentQuery } from './query';

export async function loadSanity(): Promise<Content> {
  const client = createClient({
    projectId: SANITY_PROJECT_ID ?? '',
    dataset: SANITY_DATASET,
    apiVersion: SANITY_API_VERSION,
    perspective: 'published',
    useCdn: false,
    maxRetries: 2,
  });
  return adaptContent(await client.fetch<RawContent>(contentQuery));
}
