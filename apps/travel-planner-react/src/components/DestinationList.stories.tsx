/**
 * DestinationList-Stories – Raster mit Lade-, Fehler- und Leerzustand.
 *
 * @workshop storybook-react
 * @chapter storybook-react setup/init
 * @chapter storybook-react stories/einfuehrung
 * @chapter storybook-react args/actions
 * @chapter storybook-react docs/autodocs
 * @chapter storybook-react args/controls
 */

/* Imports */
import { expect, fn } from 'storybook/test';

import preview from '../../.storybook/preview';
import { DestinationList } from './DestinationList';

/* Constants */
const destinations = [
  {
    id: 1,
    title: 'Lissabon',
    country: 'Portugal',
    description: 'Historische Straßenbahnen, farbenfrohe Häuser und Aussichtspunkte über den Tejo.',
    season: 'Frühling' as const,
    tags: ['Städtereise', 'Kultur', 'Kulinarik'],
    price: 749,
    duration: 5,
    imageUrl: 'https://images.unsplash.com/photo-1555881400-74d7acaacd8b?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 2,
    title: 'Amalfiküste',
    country: 'Italien',
    description: 'Spektakuläre Küstenstraßen, kleine Bergdörfer und das tiefblaue Mittelmeer.',
    season: 'Sommer' as const,
    tags: ['Strand', 'Roadtrip', 'Kulinarik'],
    price: 1249,
    duration: 8,
    imageUrl: 'https://images.unsplash.com/photo-1533104816931-20fa691ff6ca?auto=format&fit=crop&w=800&q=80',
  },
];

const meta = preview.meta({
  title: 'Reiseziele/DestinationList',
  component: DestinationList,
  args: { destinations, isLoading: false, error: null, onRetry: fn() },
  argTypes: {
    error: {
      control: {
        type: 'select',
        labels: { null: 'Kein Fehler' },
      },
      options: [
        null,
        'Der Server ist nicht erreichbar.',
        'Der Server antwortet nicht.',
      ],
    },
  },
});

/** @summary Geladene Reiseziele im Raster. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('article')).toHaveLength(2);
  },
});

/** @summary Ladezustand. */
export const Loading = meta.story({
  args: { isLoading: true },
});

/** @summary Fehler mit „Erneut versuchen“. */
export const LoadError = meta.story({
  args: { error: 'Der Server ist nicht erreichbar. Läuft die Mock-API?' },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Erneut versuchen' }));
    await expect(args.onRetry).toHaveBeenCalledOnce();
  },
});

/** @summary Keine Reiseziele vorhanden. */
export const Empty = meta.story({
  args: { destinations: [] },
});

/** @summary Mit Aktionszeile je Karte. */
export const WithActions = meta.story({
  args: {
    renderActions: () => (
      <button type="button" className="btn-primary w-full py-3">
        + Zur Wishlist
      </button>
    ),
  },
});
