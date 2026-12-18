// @ts-check

import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  site: 'https://marslabs.dev',

  vite: {
    plugins: [tailwindcss()],
  },

  integrations: [
    react(),
    sitemap({
      filter: (page) =>
        !page.includes('/low-effort-comics/random/') &&
        !page.includes('/low-effort-comics/og/') &&
        !page.includes('/low-effort-comics/share/'),
    }),
  ],
});
