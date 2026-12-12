import { nxE2EPreset } from '@nx/cypress/plugins/cypress-preset';
import { defineConfig } from 'cypress';

export default defineConfig({
  e2e: {
    ...nxE2EPreset(import.meta.filename, {
      cypressDir: 'src',
      webServerCommands: {
        default: process.env['CI']
          ? 'pnpm exec nx run @travel-planner/travel-planner-nuxt:serve-static'
          : 'pnpm exec nx run @travel-planner/travel-planner-nuxt:serve',
      },
      ciWebServerCommand:
        'pnpm exec nx run @travel-planner/travel-planner-nuxt:serve-static',
      ciBaseUrl: 'http://localhost:4200',
    }),
    baseUrl: 'http://localhost:4200',
  },
});
