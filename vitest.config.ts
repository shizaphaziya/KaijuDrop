import { defineConfig } from 'vitest/config';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  plugins: [vue()],
  test: {
    globals: true,
    environment: 'happy-dom',
    setupFiles: ['./tests/setup.ts'],
    alias: {
      '~': '.',
      '@': '.',
    },
    // Nuxt test utils configuration requires the server setting
    server: {
      deps: {
        inline: ['@nuxt/test-utils']
      }
    }
  },
});
