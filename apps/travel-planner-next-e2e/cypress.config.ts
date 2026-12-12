import { nxE2EPreset } from '@nx/cypress/plugins/cypress-preset';
import { defineConfig } from 'cypress';

export default defineConfig({
  e2e: {
    ...nxE2EPreset(import.meta.filename, {
      cypressDir: 'src',
      webServerCommands: {
        default: process.env['CI']
          ? 'pnpm exec nx run @travel-planner/travel-planner-next:start'
          : 'pnpm exec nx run @travel-planner/travel-planner-next:dev',
      },
      ciWebServerCommand:
        'pnpm exec nx run @travel-planner/travel-planner-next:start',
      ciBaseUrl: 'http://localhost:3000',
    }),
    baseUrl: process.env['CI']
      ? 'http://localhost:3000'
      : 'http://127.0.0.1:3000',
  },
});
