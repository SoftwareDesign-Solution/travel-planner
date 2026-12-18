/**
 * Storybook-Vorschau – lädt die globalen Styles der App und legt gemeinsame Parameter fest.
 *
 * @remarks
 * MSW (`msw-storybook-addon`) fängt Netzwerkanfragen im Browser ab; Stories legen
 * ihre Handler in `beforeEach` über `msw.use(...)` fest (siehe `src/mocks/handlers.ts`).
 *
 * @chapter storybook-react setup/preview
 * @chapter storybook-react args/parameter
 * @chapter storybook-react mocks/msw
 * @chapter storybook-react a11y/addon
 */

/* Imports */
import addonA11y from '@storybook/addon-a11y';
import addonDocs from '@storybook/addon-docs';
import { definePreview } from '@storybook/react-vite';
import { setupWorker } from 'msw/browser';
import addonMsw from 'msw-storybook-addon';
import { MINIMAL_VIEWPORTS } from 'storybook/viewport';

// Dieselbe CSS-Datei wie in der App, damit Tailwind-Klassen, Design-Tokens und Utilities greifen
import '../src/app/style.css';
import { withAppProviders } from './decorators';

// Vorhandene Viewports plus 360 px für das Browser-Review schmaler Karten
const reviewViewports = {
  ...MINIMAL_VIEWPORTS,
  review360: {
    name: 'Review · 360 px',
    styles: { width: '360px', height: '800px' },
  },
};

export default definePreview({
  addons: [
    // Eigener Worker: Anfragen ohne Handler (z. B. Bilder von Unsplash) still durchlassen
    addonMsw(async () => {
      const worker = setupWorker();
      await worker.start({ onUnhandledRequest: 'bypass', quiet: true });
      return worker;
    }),
    addonDocs(),
    addonA11y(),
  ],
  // Store und Router für jede Story, steuerbar über `parameters.route` und `parameters.preloadedState`
  decorators: [withAppProviders],
  // Für jede Komponente automatisch eine Doku-Seite aus Props, TSDoc und Stories erzeugen
  tags: ['autodocs'],
  parameters: {
    // Barrierefreiheit: axe-Verstöße lassen den Story-Test fehlschlagen (Standard wäre "todo" = nur Warnung).
    // Ausnahmen nur gezielt je Story über parameters.a11y.config.rules – mit Kommentar, warum.
    a11y: { test: 'error' },
    viewport: { options: reviewViewports },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
});
