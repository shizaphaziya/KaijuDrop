import { defineConfig } from 'vitest/config';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  plugins: [vue()],
  test: {
    globals: true,
    environment: 'node',
    setupFiles: ['./tests/setup.ts'],
    alias: {
      '~': '.',
      '@': '.',
    },
    server: {
      deps: {
        inline: ['@nuxt/test-utils']
      }
    }
  },
});
