import { nxE2EPreset } from '@nx/cypress/plugins/cypress-preset';
import { defineConfig } from 'cypress';

export default defineConfig({
  e2e: {
    ...nxE2EPreset(import.meta.filename, {
      cypressDir: 'src',
      webServerCommands: {
        // default: process.env['CI']
        //   ? 'pnpm exec nx run @travel-planner/travel-planner-react:preview'
        //   : 'pnpm exec nx run @travel-planner/travel-planner-react:dev',
        // production:
        //   'pnpm exec nx run @travel-planner/travel-planner-react:preview',
        // App und Mock-API zusammen starten; die E2E-Tests brauchen beide
        // (`dev-all` bzw. `preview-all` in der package.json der App). Bindestrich statt
        // Doppelpunkt: Nx liest `projekt:ziel:konfiguration`, `dev:all` wäre Ziel `dev`.
        default: process.env['CI']
          ? 'pnpm exec nx run @travel-planner/travel-planner-react:preview-all'
          : 'pnpm exec nx run @travel-planner/travel-planner-react:dev-all',
        production:
          'pnpm exec nx run @travel-planner/travel-planner-react:preview-all',
      },
      // ciWebServerCommand:
      //   'pnpm exec nx run @travel-planner/travel-planner-react:preview',
      ciWebServerCommand:
        'pnpm exec nx run @travel-planner/travel-planner-react:preview-all',
      ciBaseUrl: 'http://localhost:4300',
    }),
    baseUrl: process.env['CI']
      ? 'http://localhost:4300'
      : 'http://localhost:4200',
    // Öffentliche Werte für die Specs, abrufbar per `Cypress.expose('apiUrl')`
    expose: {
      apiUrl: 'http://localhost:3001',
    },
  },
});
