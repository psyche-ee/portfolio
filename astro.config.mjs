// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  integrations: [react()],
  vite: {
    plugins: [tailwindcss()],
    resolve: {
      conditions: ['import', 'browser', 'default'],
      alias: {
        'lucide-react': 'lucide-react/dist/esm/lucide-react.mjs',
      },
    },
    ssr: {
      noExternal: ['lucide-react', 'lucide-react/dist/esm/lucide-react.mjs'],
      resolve: {
        conditions: ['import', 'browser', 'default'],
        alias: {
          'lucide-react': 'lucide-react/dist/esm/lucide-react.mjs',
        },
      },
    },
  },
});
