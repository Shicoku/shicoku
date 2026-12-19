// @ts-check
import { defineConfig } from 'astro/config';

import cloudflare from '@astrojs/cloudflare';
import icon from 'astro-icon';

// https://astro.build/config
export default defineConfig({
  adapter: cloudflare({ imageService: 'passthrough' }),
  integrations: [
    icon({
      iconDir: 'src/assets/links',
      include: {
        tabler: [
          'arrow-left',
          'arrow-up-right',
          'brand-discord',
          'brand-github',
          'brand-x',
          'dots-filled',
          'home',
        ],
      },
    }),
  ],
  site: 'https://shicoku.com',
});
