/**
 * Storybook-Hauptkonfiguration – Framework, Addons und Fundorte der Stories.
 *
 * @chapter storybook-react setup/main
 * @chapter storybook-react stories/sidebar
 * @chapter storybook-react a11y/addon
 * @chapter storybook-react chromatic/referenz
 */

/* Imports */
import { defineMain } from '@storybook/react-vite/node';

export default defineMain({
  // Stories liegen direkt neben ihren Komponenten (colocated)
  stories: ['../src/**/*.mdx', '../src/**/*.stories.@(ts|tsx)'],
  // Gruppen in der Sidebar in fester Reihenfolge statt alphabetisch.
  // Neue Stories bekommen einen `title` mit einer dieser Gruppen, z. B. 'Formular/SelectField'.
  storySorts: [
    {
      order: [
        'Einführung',
        'Grundlagen',
        ['Farben', 'Typografie', 'Utilities'],
        'Formular',
        'Rückmeldung',
        'Reiseziele',
        'Layout',
        'Konto',
      ],
    },
  ],
  addons: [
    '@storybook/addon-vitest',
    '@storybook/addon-docs',
    '@storybook/addon-a11y',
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
