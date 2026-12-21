/// <reference types="vitest/config" />
import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';

// Story tests through the Storybook Vitest addon (replaces the test runner,
// which Storybook 11 dropped). Kept out of vite.config.ts so `nx test` stays
// on the jsdom unit tests. Run with `nx run react-aria:test-storybook`.
export default defineConfig({
  root: __dirname,
  cacheDir: '../../node_modules/.vite/packages/react-aria-storybook',

  plugins: [react()],

  resolve: {
    tsconfigPaths: true,
  },

  test: {
    projects: [
      {
        extends: true,
        plugins: [
          storybookTest({ configDir: path.join(__dirname, '.storybook') }),
        ],
        test: {
          name: 'storybook',
          browser: {
            enabled: true,
            headless: true,
            provider: playwright({}),
            instances: [{ browser: 'chromium' }],
          },
        },
      },
    ],
  },
});
