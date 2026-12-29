import { nxE2EPreset } from '@nx/cypress/plugins/cypress-preset';
import { defineConfig } from 'cypress';

export default defineConfig({
  e2e: {
    ...nxE2EPreset(import.meta.filename, {
      cypressDir: 'src',
      webServerCommands: {
        // Vorher: nur die App, ohne Mock-API
        // default: process.env['CI']
        //   ? 'pnpm exec nx run @travel-planner/travel-planner-vue:preview'
        //   : 'pnpm exec nx run @travel-planner/travel-planner-vue:dev',
        // production:
        //   'pnpm exec nx run @travel-planner/travel-planner-vue:preview',
        // App und Mock-API zusammen starten (`dev-all` bzw. `preview-all` in der package.json
        // der App). Bindestrich statt Doppelpunkt: Das Cypress-Plugin läse bei `dev:all` nur `dev`.
        default: process.env['CI']
          ? 'pnpm exec nx run @travel-planner/travel-planner-vue:preview-all'
          : 'pnpm exec nx run @travel-planner/travel-planner-vue:dev-all',
        production:
          'pnpm exec nx run @travel-planner/travel-planner-vue:preview-all',
      },
      // ciWebServerCommand:
      //   'pnpm exec nx run @travel-planner/travel-planner-vue:preview',
      ciWebServerCommand:
        'pnpm exec nx run @travel-planner/travel-planner-vue:preview-all',
      ciBaseUrl: 'http://localhost:4300',
    }),
    baseUrl: process.env['CI']
      ? 'http://localhost:4300'
      : 'http://localhost:4200',
  },
});
