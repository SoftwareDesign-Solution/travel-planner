/**
 * SimilarDestinations-Stories – kleine Karten „Ähnliche Ziele“.
 *
 * @workshop storybook-react
 */

/* Imports */
import { MemoryRouter } from 'react-router';
import { expect } from 'storybook/test';

import type { Destination } from '@/schemas/destination.schema';

import preview from '../../../../.storybook/preview';
import { SimilarDestinations } from './SimilarDestinations';

/* Constants */

/** Nur die Felder, die die Karten anzeigen; der Rest ist für die Story nicht nötig. */
const createDestination = (
  id: number,
  title: string,
  slug: string,
  price: number,
  duration: number,
  imageUrl: string,
): Destination => ({ id, title, slug, price, duration, imageUrl }) as Destination;

const destinations = [
  createDestination(
    1,
    'Lissabon',
    'lissabon-pt',
    749,
    5,
    'https://images.unsplash.com/photo-1555881400-74d7acaacd8b?auto=format&fit=crop&w=200&q=80',
  ),
  createDestination(
    10,
    'Kreta',
    'kreta-gr',
    899,
    9,
    'https://images.unsplash.com/photo-1504512485720-7d83a16ee930?auto=format&fit=crop&w=200&q=80',
  ),
  createDestination(
    12,
    'Edinburgh',
    'edinburgh-gb',
    699,
    4,
    'https://images.unsplash.com/photo-1506377585622-bedcbb027afc?auto=format&fit=crop&w=200&q=80',
  ),
];

const meta = preview.meta({
  title: 'Reiseziele/SimilarDestinations',
  component: SimilarDestinations,
  args: { destinations },
  // Die Karten sind Links und brauchen einen Router
  decorators: [
    (Story) => (
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    ),
  ],
});

/** @summary Drei ähnliche Ziele mit Link zur Detailseite. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: /Lissabon/ })).toHaveAttribute(
      'href',
      '/destinations/lissabon-pt',
    );
    await expect(canvas.getByText(/ab 749/)).toBeVisible();
  },
});

/** @summary Nur ein ähnliches Ziel. */
export const Single = meta.story({
  args: { destinations: destinations.slice(0, 1) },
});

/** @summary Ohne Einträge wird nichts angezeigt. */
export const Empty = meta.story({
  args: { destinations: [] },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('list')).not.toBeInTheDocument();
  },
});
