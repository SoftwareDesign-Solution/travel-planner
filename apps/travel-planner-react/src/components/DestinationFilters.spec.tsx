/**
 * Tests für die Filterleiste mit der React Testing Library.
 *
 * @remarks
 * Die Komponente ist kontrolliert; ein kleiner Wrapper hält den Zustand wie die
 * Seite, damit Eingaben sichtbar werden.
 */

/* Imports */
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';

import {
  DEFAULT_DESTINATION_FILTER,
  type DestinationFilter,
} from '@/schemas/destination-filter.schema';

import { DestinationFilters } from './DestinationFilters';

/* Functions */
function setup(initial: DestinationFilter = DEFAULT_DESTINATION_FILTER) {
  const onChange = vi.fn();

  function Wrapper() {
    const [filter, setFilter] = useState(initial);
    return (
      <DestinationFilters
        filter={filter}
        availableTags={['Kultur', 'Meer', 'Natur']}
        onFilterChange={(next) => {
          setFilter(next);
          onChange(next);
        }}
      />
    );
  }

  render(<Wrapper />);
  return { onChange, user: userEvent.setup() };
}

describe('DestinationFilters', () => {
  it('meldet Suchtext, Saison und Sortierfeld', async () => {
    const { onChange, user } = setup();

    await user.type(screen.getByRole('searchbox', { name: 'Ziel suchen' }), 'Lis');
    await user.selectOptions(screen.getByRole('combobox', { name: 'Saison' }), 'Winter');
    await user.selectOptions(screen.getByRole('combobox', { name: 'Sortieren nach' }), 'price');

    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ search: 'Lis', season: 'Winter', sortField: 'price' }),
    );
  });

  it('setzt „Alle Saisons“ als null zurück', async () => {
    const { onChange, user } = setup({ ...DEFAULT_DESTINATION_FILTER, season: 'Sommer' });

    await user.selectOptions(screen.getByRole('combobox', { name: 'Saison' }), '');

    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ season: null }));
  });

  it('schaltet die Sortierrichtung um', async () => {
    const { user } = setup();
    const toggle = screen.getByRole('button', { name: /Sortierrichtung: Aufsteigend/ });

    await user.click(toggle);

    expect(screen.getByRole('button', { name: /Sortierrichtung: Absteigend/ })).toBeVisible();
  });

  it('wählt Tags per Chip an und ab', async () => {
    const { onChange, user } = setup();
    const chip = screen.getByRole('button', { name: 'Meer' });

    await user.click(chip);
    expect(chip).toHaveAttribute('aria-pressed', 'true');
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ tags: ['Meer'] }));

    await user.click(chip);
    expect(chip).toHaveAttribute('aria-pressed', 'false');
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ tags: [] }));
  });

  it('zeigt „Filter zurücksetzen“ nur bei aktivem Filter und setzt alles zurück', async () => {
    const { onChange, user } = setup();
    expect(screen.queryByRole('button', { name: 'Filter zurücksetzen' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Natur' }));
    await user.click(screen.getByRole('button', { name: 'Filter zurücksetzen' }));

    expect(onChange).toHaveBeenLastCalledWith(DEFAULT_DESTINATION_FILTER);
    expect(screen.queryByRole('button', { name: 'Filter zurücksetzen' })).not.toBeInTheDocument();
  });
});
