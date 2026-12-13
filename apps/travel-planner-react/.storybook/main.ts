/**
 * Storybook-Hauptkonfiguration – Framework, Addons und Fundorte der Stories.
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
  ],
  framework: {
    name: '@storybook/react-vite',
    options: {
      // Dieselbe Vite-Konfiguration wie die App (u. a. Tailwind-Plugin)
      builder: { viteConfigPath: 'vite.config.mts' },
    },
  },
});
