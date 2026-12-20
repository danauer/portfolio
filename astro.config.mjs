// @ts-check
import { defineConfig } from 'astro/config';

import react from '@astrojs/react';
import markdoc from '@astrojs/markdoc';
import keystatic from '@keystatic/astro';
import sitemap from '@astrojs/sitemap';

// The Keystatic admin UI needs a server, so it only runs under `astro dev`.
// Production builds are fully static for GitHub Pages.
const isDev = process.argv.includes('dev');

// Preview pages for working on the site, served by `astro dev` only (see src/dev/).
/** @type {import('astro').AstroIntegration} */
const devPages = {
  name: 'dev-pages',
  hooks: {
    'astro:config:setup': ({ injectRoute }) => {
      injectRoute({ pattern: '/dev/pixel-field', entrypoint: './src/dev/pixel-field.astro' });
    },
  },
};

// https://astro.build/config
export default defineConfig({
  // The GitHub Pages workflow sets both. The default keeps canonical and social image URLs absolute elsewhere.
  site: process.env.SITE_URL || 'https://www.auer.co',
  base: process.env.BASE_PATH || '/',
  trailingSlash: 'ignore',
  integrations: [
    react(),
    markdoc(),
    // Photography is hidden for now (and marked noindex), so it's left out.
    sitemap({ filter: (page) => !/\/(photography|photos)\//.test(page) }),
    ...(isDev ? [keystatic(), devPages] : []),
  ],
});
