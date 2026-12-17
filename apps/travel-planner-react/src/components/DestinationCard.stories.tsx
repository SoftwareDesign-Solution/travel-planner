/**
 * DestinationCard-Stories – Karte eines Reiseziels für Katalog und Wishlist.
 *
 * @workshop storybook-react
 * @chapter storybook-react stories/csf-factory
 * @chapter storybook-react stories/varianten
 * @chapter storybook-react chromatic/referenz
 */

/* Imports */
// import { expect, fn } from 'storybook/test';
import { expect } from 'storybook/test';

import preview from '../../.storybook/preview';
import { type CardDestination, DestinationCard } from './DestinationCard';

/* Constants */
const lissabon: CardDestination = {
  title: 'Lissabon',
  country: 'Portugal',
  description:
    'Historische Straßenbahnen, farbenfrohe Häuser und Aussichtspunkte über den Tejo machen Lissabon zum idealen Ziel für einen abwechslungsreichen Städtetrip.',
  season: 'Frühling',
  tags: ['Städtereise', 'Kultur', 'Kulinarik', 'Meer'],
  price: 749,
  duration: 5,
  imageUrl:
    'https://images.unsplash.com/photo-1555881400-74d7acaacd8b?auto=format&fit=crop&w=800&q=80',
};

const meta = preview.meta({
  title: 'Reiseziele/DestinationCard',
  component: DestinationCard,
  args: { destination: lissabon },
  decorators: [
    (Story) => (
      <div className="max-w-[340px]">
        <Story />
      </div>
    ),
  ],
});

/** @summary Katalogkarte mit formatiertem Preis und höchstens drei Tags. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByText('ab 749 €')).toBeVisible();
    await expect(canvas.getAllByRole('listitem')).toHaveLength(3);
  },
});

/** @summary Reisedauer als Spanne („7–10 Tage“). */
export const DurationRange = meta.story({
  args: {
    destination: { ...lissabon, duration: 7, durationMax: 10 },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('7–10 Tage')).toBeVisible();
  },
});

/** @summary Langer Titel, Chromatic nimmt ihn mobil und am Desktop auf. */
export const LongTitle = meta.story({
  args: {
    destination: { ...lissabon, title: 'Lissabon und die Atlantikküste' },
  },
  parameters: {
    chromatic: {
      modes: {
        Mobil: { viewport: 320 },
        Desktop: { viewport: 1280 },
      },
    },
  },
});

// Vor der Umstellung auf Links (`to` statt `onOpen`)
// /** @summary Klickbarer Titel über `onOpen`. */
// export const Clickable = meta.story({
//   args: { onOpen: fn() },
//   play: async ({ args, canvas, userEvent }) => {
//     await userEvent.click(canvas.getByRole('button', { name: /Lissabon/ }));
//     await expect(args.onOpen).toHaveBeenCalledOnce();
//   },
// });

/** @summary Titel als Link über `to`, z. B. auf die Detailseite. */
export const Linked = meta.story({
  args: { to: '/destinations/lissabon-pt' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: /Lissabon/ })).toHaveAttribute(
      'href',
      '/destinations/lissabon-pt',
    );
  },
});

/** @summary Wishlist-Variante mit Saison in der Meta-Zeile und Aktionen. */
export const WithActions = meta.story({
  args: {
    showSeasonInMeta: true,
    actions: (
      <button type="button" className="btn-primary w-full py-3">
        + Zur Wishlist
      </button>
    ),
  },
});
