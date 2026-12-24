import { existsSync } from 'node:fs';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig, envField } from 'astro/config';

if (existsSync('.env')) process.loadEnvFile('.env');

/**
 * Página interna `/sistema` con los componentes base.
 * Existe en `astro dev` y con SHOW_SANDBOX=true; nunca en la compilación normal.
 * @returns {import('astro').AstroIntegration}
 */
function sandbox() {
  return {
    name: 'ciap-sandbox',
    hooks: {
      'astro:config:setup': ({ command, injectRoute }) => {
        if (command !== 'dev' && process.env.SHOW_SANDBOX !== 'true') return;
        injectRoute({ pattern: '/sistema', entrypoint: './src/sandbox/sistema.astro' });
      },
    },
  };
}

export default defineConfig({
  site: process.env.SITE_URL || 'http://localhost:4321',
  output: 'static',
  integrations: [react(), sitemap({ filter: (page) => new URL(page).pathname !== '/sistema/' }), sandbox()],
  image: { domains: ['cdn.sanity.io'] },
  vite: { plugins: [tailwindcss()] },
  env: {
    schema: {
      DATA_SOURCE: envField.enum({
        context: 'server',
        access: 'public',
        values: ['mock', 'mixed', 'sanity'],
        default: 'mock',
      }),
      SANITY_PROJECT_ID: envField.string({ context: 'server', access: 'public', optional: true }),
      SANITY_DATASET: envField.string({
        context: 'server',
        access: 'public',
        default: 'production',
      }),
      SANITY_API_VERSION: envField.string({
        context: 'server',
        access: 'public',
        default: '2026-12-01',
      }),
    },
  },
});
