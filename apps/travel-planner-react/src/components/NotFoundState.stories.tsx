/**
 * NotFoundState-Stories – Hinweis für unbekannte Seiten und Einträge.
 *
 * @workshop storybook-react
 */

/* Imports */
import { MemoryRouter } from 'react-router';
import { expect } from 'storybook/test';

import preview from '../../.storybook/preview';
import { NotFoundState } from './NotFoundState';

const meta = preview.meta({
  title: 'Rückmeldung/NotFoundState',
  component: NotFoundState,
  args: {
    title: 'Reiseziel nicht gefunden',
    description: 'Zu „atlantis-xx“ gibt es kein Reiseziel. Vielleicht wurde es entfernt.',
  },
  // Der Link braucht einen Router
  decorators: [
    (Story) => (
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    ),
  ],
});

/** @summary Unbekanntes Reiseziel mit Link zurück zum Katalog. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: 'Zu allen Reisezielen' })).toHaveAttribute(
      'href',
      '/destinations',
    );
  },
});

/** @summary Nur Überschrift, z. B. für unbekannte URLs. */
export const TitleOnly = meta.story({
  args: { title: 'Seite nicht gefunden', description: undefined },
});
