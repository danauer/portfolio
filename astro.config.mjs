// @ts-check
import { defineConfig } from 'astro/config';

import react from '@astrojs/react';
import markdoc from '@astrojs/markdoc';
import keystatic from '@keystatic/astro';
import sitemap from '@astrojs/sitemap';

// The Keystatic admin UI needs a server, so it only runs under `astro dev`.
// Production builds are fully static for GitHub Pages.
const isDev = process.argv.includes('dev');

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
    ...(isDev ? [keystatic()] : []),
  ],
});
