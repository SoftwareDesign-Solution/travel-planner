/**
 * DestinationFilters-Stories – Filterleiste mit Saison, Sortierung, Suche und Tag-Chips.
 *
 * @workshop storybook-react
 */

/* Imports */
import { useState } from 'react';
import { expect, fn } from 'storybook/test';

import { DEFAULT_DESTINATION_FILTER } from '@/schemas/destination-filter.schema';

import preview from '../../.storybook/preview';
import { DestinationFilters } from './DestinationFilters';

const meta = preview.meta({
  title: 'Reiseziele/DestinationFilters',
  component: DestinationFilters,
  args: {
    filter: DEFAULT_DESTINATION_FILTER,
    onFilterChange: fn(),
    availableTags: ['Kultur', 'Kulinarik', 'Meer', 'Natur', 'Städtereise', 'Strand'],
    // Vor der Angleichung ans Mockup: Überschrift über `heading`
    // heading: <h1 className="font-display text-4xl">Reiseziele entdecken</h1>,
  },
  // Kontrollierte Komponente: Zustand im Story-Render halten, damit sie bedienbar ist
  render: function Render(args) {
    const [filter, setFilter] = useState(args.filter);
    return (
      <DestinationFilters
        {...args}
        filter={filter}
        onFilterChange={(next) => {
          setFilter(next);
          args.onFilterChange(next);
        }}
      />
    );
  },
});

/** @summary Ausgangszustand ohne aktive Filter, „Filter zurücksetzen“ ist ausgeblendet. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('button', { name: 'Filter zurücksetzen' })).not.toBeInTheDocument();
  },
});

/** @summary Tag wählen, dann alle Filter zurücksetzen. */
export const SelectTagAndReset = meta.story({
  play: async ({ args, canvas, userEvent }) => {
    const tag = canvas.getByRole('button', { name: 'Meer' });
    await userEvent.click(tag);
    await expect(tag).toHaveAttribute('aria-pressed', 'true');
    await expect(args.onFilterChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ tags: ['Meer'] }),
    );

    await userEvent.click(canvas.getByRole('button', { name: 'Filter zurücksetzen' }));
    await expect(tag).toHaveAttribute('aria-pressed', 'false');
  },
});

/** @summary Suchtext, Saison und Sortierrichtung ändern. */
export const SearchSeasonAndSort = meta.story({
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('searchbox', { name: 'Suche' }), 'Lis');
    await userEvent.selectOptions(canvas.getByRole('combobox', { name: 'Saison' }), 'Sommer');
    await userEvent.click(canvas.getByRole('button', { name: /Sortierrichtung/ }));

    await expect(args.onFilterChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ search: 'Lis', season: 'Sommer', sortDirection: 'desc' }),
    );
  },
});

/** @summary Mit gesetzten Filtern gestartet, z. B. aus der Wishlist. */
export const WithActiveFilter = meta.story({
  args: {
    filter: { ...DEFAULT_DESTINATION_FILTER, season: 'Winter', tags: ['Natur'] },
  },
});

/** @summary Ohne Tags: die Chip-Zeile entfällt. */
export const WithoutTags = meta.story({
  args: { availableTags: [] },
});
