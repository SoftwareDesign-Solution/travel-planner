/**
 * Storybook-Hauptkonfiguration – Framework, Addons und Fundorte der Stories.
 *
 * @chapter storybook-react setup/main
 * @chapter storybook-react a11y/addon
 * @chapter storybook-react chromatic/referenz
 */

/* Imports */
import { defineMain } from '@storybook/react-vite/node';

export default defineMain({
  // Stories liegen direkt neben ihren Komponenten (colocated)
  stories: ['../src/**/*.mdx', '../src/**/*.stories.@(ts|tsx)'],
  addons: [
    '@storybook/addon-vitest',
    '@storybook/addon-a11y',
    '@storybook/addon-docs',
    // Visual Tests mit Chromatic (Panel „Visual Tests“); Token nur über CHROMATIC_PROJECT_TOKEN
    '@chromatic-com/storybook',
  ],
  framework: {
    name: '@storybook/react-vite',
    options: {
      // Dieselbe Vite-Konfiguration wie die App (u. a. Tailwind-Plugin)
      builder: { viteConfigPath: 'vite.config.mts' },
    },
  },
});
