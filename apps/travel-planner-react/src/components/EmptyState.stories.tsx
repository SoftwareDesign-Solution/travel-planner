/**
 * EmptyState-Stories – Hinweis, wenn nichts anzuzeigen ist.
 *
 * @workshop storybook-react
 */

/* Imports */
import { expect } from 'storybook/test';

import preview from '../../.storybook/preview';
import { EmptyState } from './EmptyState';

const meta = preview.meta({
  title: 'Rückmeldung/EmptyState',
  component: EmptyState,
  args: { title: 'Deine Wishlist ist noch leer' },
});

/** @summary Nur Überschrift. */
export const Default = meta.story({});

/** @summary Mit Erklärtext, z. B. bei leeren Filterergebnissen. */
export const WithDescription = meta.story({
  args: {
    title: 'Keine Reiseziele gefunden',
    description: 'Passe die Filter an oder setze sie zurück.',
  },
});

/** @summary Mit Aktion, z. B. Link zum Katalog. */
export const WithAction = meta.story({
  args: {
    description: 'Stöbere im Katalog und merke dir Reiseziele, die dich interessieren.',
    action: (
      <button type="button" className="btn-primary">
        Ziele entdecken
      </button>
    ),
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Ziele entdecken' })).toBeVisible();
  },
});
