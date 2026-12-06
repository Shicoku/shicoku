// @ts-check
import { defineConfig } from 'astro/config';

import cloudflare from '@astrojs/cloudflare';

// Separate config keeps the existing Vercel deployment unchanged.
export default defineConfig({
  adapter: cloudflare({ imageService: 'passthrough' }),
  site: 'https://shicoku.vercel.app',
});
