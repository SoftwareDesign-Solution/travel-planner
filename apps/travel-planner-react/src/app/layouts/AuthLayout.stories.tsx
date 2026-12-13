/**
 * AuthLayout-Stories – zweispaltiger Rahmen für Login und Registrierung.
 */

/* Imports */
import { MemoryRouter } from 'react-router';

import preview from '../../../.storybook/preview';
import { AuthLayout } from './AuthLayout';

const meta = preview.meta({
  component: AuthLayout,
  parameters: { layout: 'fullscreen' },
  args: {
    hero: {
      imageUrl:
        'https://images.unsplash.com/photo-1555881400-74d7acaacd8b?auto=format&fit=crop&w=1200&q=80',
      title: 'Lissabon',
      country: 'Portugal',
    },
    tone: 'teal',
    claim: 'Sammle Orte, bevor du Tickets buchst.',
    children: <h1 className="font-display text-[44px] leading-none">Willkommen zurück</h1>,
  },
  // Das Logo ist ein Link und braucht einen Router
  decorators: [
    (Story) => (
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    ),
  ],
});

/** @summary Login-Variante (Teal). */
export const Teal = meta.story();

/** @summary Registrierungs-Variante (Koralle) mit Zusatzzeile. */
export const Coral = meta.story({
  args: {
    tone: 'coral',
    claim: 'Drei Felder, dann planst du.',
    subline: 'Kostenlos für Schulungszwecke. Keine Kreditkarte.',
  },
});
