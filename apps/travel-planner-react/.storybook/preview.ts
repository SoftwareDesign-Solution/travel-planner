/**
 * Storybook-Vorschau – lädt die globalen Styles der App und legt gemeinsame Parameter fest.
 */

/* Imports */
import addonA11y from '@storybook/addon-a11y';
import addonDocs from '@storybook/addon-docs';
import { definePreview } from '@storybook/react-vite';

// Dieselbe CSS-Datei wie in der App, damit Tailwind-Klassen, Design-Tokens und Utilities greifen
import '../src/app/style.css';

export default definePreview({
  addons: [addonA11y(), addonDocs()],
  // Für jede Komponente automatisch eine Doku-Seite aus Props, TSDoc und Stories erzeugen
  tags: ['autodocs'],
  parameters: {
    // Gruppen in der Seitenleiste in fester Reihenfolge statt alphabetisch.
    // Neue Stories bekommen einen `title` mit einer dieser Gruppen, z. B. 'Formular/SelectField'.
    options: {
      storySort: {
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
    },
    // Barrierefreiheit: axe-Verstöße lassen den Story-Test fehlschlagen (Standard wäre "todo" = nur Warnung).
    // Ausnahmen nur gezielt je Story über parameters.a11y.config.rules – mit Kommentar, warum.
    a11y: { test: 'error' },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
});
