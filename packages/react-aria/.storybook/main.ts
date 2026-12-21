// This file has been automatically migrated to valid ESM format by Storybook.
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import type { StorybookConfig } from '@storybook/react-vite';

const require = createRequire(import.meta.url);

// These options were migrated by @nx/storybook:convert-to-inferred from the project.json file.
// const configValues = { default: {}, ci: {} };

// Determine the correct configValue to use based on the configuration
// const nxConfiguration = process.env.NX_TASK_TARGET_CONFIGURATION ?? 'default';

// const options = {
//   ...configValues.default,
//   ...(configValues[nxConfiguration] ?? {}),
// };

const config: StorybookConfig = {
  stories: ['../src/**/*.mdx', '../src/**/*.stories.@(js|jsx|ts|tsx)'],
  // staticDirs: ['../public'],
  addons: [
    getAbsolutePath('@storybook-community/storybook-dark-mode'),
    getAbsolutePath('@storybook/addon-themes'),
    getAbsolutePath('@storybook/addon-a11y'),
    getAbsolutePath('@storybook/addon-docs'),
    getAbsolutePath('@chromatic-com/storybook'),
    getAbsolutePath('@storybook/addon-vitest'),
    getAbsolutePath('storybook-addon-tag-badges'),
  ],
  framework: {
    name: getAbsolutePath('@storybook/react-vite'),
    options: {
      builder: {
        viteConfigPath: './vite.config.ts',
      },
    },
  },
  async viteFinal(config) {
    const { mergeConfig } = await import('vite');

    return mergeConfig(config, {
      optimizeDeps: {
        include: [
          '@storybook-community/storybook-dark-mode',
          '@storybook/addon-themes',
          'storybook/theming',
        ],
      },
    });
  },
  // Storybook 11 extracts props on the server by default, but that ignores
  // `propFilter`, so every component lists Panda's style props (`base`,
  // `@/2xl`, ...). Keep builder docgen until the server path can filter them.
  // Builder docgen is deprecated and goes away in Storybook 12.
  features: {
    docgenServer: false,
  },

  typescript: {
    check: false,
    reactDocgen: 'react-docgen-typescript',
    reactDocgenTypescriptOptions: {
      shouldExtractLiteralValuesFromEnum: true,
      shouldRemoveUndefinedFromOptional: true,
      // propFilter: (prop) => {
      //   if (prop.parent) {
      //     if (
      //       prop.parent.fileName.match(/@ark-ui/) ||
      //       prop.parent.fileName.match(/@bend-ui/)
      //     ) {
      //       return true;
      //     } else {
      //       return !/node_modules/.test(prop.parent.fileName);
      //     }
      //   }
      //   return true;
      // },
      propFilter: (prop) => {
        if (!prop.parent) return true;

        const fileName = prop.parent.fileName;

        // Filter out node_modules
        if (/node_modules/.test(fileName)) {
          return false;
        }

        // Filter out styled-system package (both relative and absolute paths)
        if (
          /packages\/styled-system/.test(fileName) ||
          /@bend-ui\/styled-system/.test(fileName)
        ) {
          return false;
        }

        return true;
      },
    },
  },
  docs: {},
};

export default config;

function getAbsolutePath(value: string): any {
  return dirname(require.resolve(join(value, 'package.json')));
}
