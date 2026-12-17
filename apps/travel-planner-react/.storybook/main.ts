/**
 * Storybook-Hauptkonfiguration – Framework, Addons und Fundorte der Stories.
 *
 * @chapter storybook-react setup/main
 * @chapter storybook-react stories/sidebar
 * @chapter storybook-react a11y/addon
 * @chapter storybook-react chromatic/referenz
 * @chapter storybook-react docs/mdx
 */

/* Imports */
import { defineMain } from '@storybook/react-vite/node';
import remarkGfm from 'remark-gfm';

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
    // '@storybook/addon-docs',
    {
      name: '@storybook/addon-docs',
      options: {
        // MDX kennt ohne Plugin keine GitHub-Erweiterungen wie Tabellen, Aufgabenlisten
        // und Durchstreichen – remark-gfm schaltet sie für alle MDX-Seiten ein
        mdxPluginOptions: { mdxCompileOptions: { remarkPlugins: [remarkGfm] } },
      },
    },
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
