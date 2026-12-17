import { defineConfig } from 'vitest/config';
import path from 'node:path';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';

export default defineConfig({
  test: {
    projects: [
      '**/vite.config.{mjs,js,ts,mts}',
      '**/vitest.config.{mjs,js,ts,mts}',
      '!vitest.config.{mjs,js,ts,mts}',
      '!vite.config.{mjs,js,ts,mts}',
      {
        // Vite-Konfiguration der App: React-Plugin, Tailwind und Alias `@/`
        extends: './apps/travel-planner-react/vite.config.mts',
        plugins: [
          // The plugin will run tests for the stories defined in your Storybook config
          // See options at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon#storybooktest
          storybookTest({
            configDir: path.join(
              import.meta.dirname,
              'apps/travel-planner-react/.storybook',
            ),
          }),
        ],
        test: {
          name: 'storybook',
          // Fester Port: Der Standard 63315 liegt unter Windows oft in einem reservierten Bereich (EACCES)
          api: { port: 5199, host: '127.0.0.1' },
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
