import { nxE2EPreset } from '@nx/cypress/plugins/cypress-preset';
import { defineConfig } from 'cypress';

export default defineConfig({
  e2e: {
    ...nxE2EPreset(import.meta.filename, {
      cypressDir: 'src',
      webServerCommands: {
        default: process.env['CI']
          ? 'pnpm exec nx run @travel-planner/travel-planner-react:preview'
          : 'pnpm exec nx run @travel-planner/travel-planner-react:dev',
        production:
          'pnpm exec nx run @travel-planner/travel-planner-react:preview',
      },
      ciWebServerCommand:
        'pnpm exec nx run @travel-planner/travel-planner-react:preview',
      ciBaseUrl: 'http://localhost:4300',
    }),
    baseUrl: process.env['CI']
      ? 'http://localhost:4300'
      : 'http://localhost:4200',
  },
});
