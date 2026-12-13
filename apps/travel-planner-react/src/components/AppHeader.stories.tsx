/**
 * AppHeader-Stories – Kopfzeile mit Logo, Hauptnavigation und Konto-Bereich.
 */

/* Imports */
import { MemoryRouter } from 'react-router';
import { expect } from 'storybook/test';

import preview from '../../.storybook/preview';
import { AppHeader } from './AppHeader';

const meta = preview.meta({
  component: AppHeader,
  parameters: { layout: 'fullscreen' },
  // Links und NavLinks brauchen einen Router; „/destinations“ markiert den aktiven Link
  decorators: [
    (Story) => (
      <MemoryRouter initialEntries={['/destinations']}>
        <Story />
      </MemoryRouter>
    ),
  ],
});

/** @summary Header mit beiden Konto-Zuständen (Bedingung folgt in Phase 8). */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('navigation', { name: 'Hauptnavigation' })).toBeVisible();
    await expect(canvas.getByRole('link', { name: 'Anmelden' })).toHaveAttribute('href', '/login');
    await expect(canvas.getByRole('link', { name: 'Registrieren' })).toHaveAttribute(
      'href',
      '/register',
    );
    await expect(canvas.getByRole('link', { name: 'Ziele entdecken' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  },
});
