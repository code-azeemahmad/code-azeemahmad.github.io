import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  site: process.env.ASTRO_SITE || 'https://azeemahmad.me',
  base: process.env.ASTRO_BASE || '/',
  output: 'static',
  integrations: [react()],
  vite: {
    plugins: [tailwindcss()],
    // Local chat backend, see docs/08-deployment/vercel.md
    server: { proxy: { '/api': 'http://127.0.0.1:8000' } },
  },
});
