/**
 * Tests für die Filterleiste: Was sieht der Benutzer, und was meldet die Komponente?
 *
 * @workshop next
 * @exercise next/24.2 Suchkomponente automatisiert testen\Suchfeld testen
 */

/* Imports */
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { DEFAULT_DESTINATION_FILTER } from '@/schemas/destination-filter.schema';

import { DestinationFilters } from './DestinationFilters';

/* Functions */

/** Rendert die Filterleiste und liefert, was die Tests brauchen. */
function setup(filter = DEFAULT_DESTINATION_FILTER) {
  const onFilterChange = vi.fn();
  render(
    <DestinationFilters
      filter={filter}
      onFilterChange={onFilterChange}
      availableTags={['Kultur', 'Strand']}
    />,
  );
  return { onFilterChange, user: userEvent.setup() };
}

describe('DestinationFilters', () => {
  it('zeigt den aktuellen Suchbegriff', () => {
    setup({ ...DEFAULT_DESTINATION_FILTER, search: 'Kyoto' });

    expect(screen.getByRole('searchbox', { name: 'Suche' })).toHaveValue('Kyoto');
  });

  it('meldet einen neuen Suchbegriff', async () => {
    const { onFilterChange, user } = setup();

    await user.type(screen.getByRole('searchbox', { name: 'Suche' }), 'K');

    expect(onFilterChange).toHaveBeenCalledExactlyOnceWith({
      ...DEFAULT_DESTINATION_FILTER,
      search: 'K',
    });
  });

  it('meldet die gewählte Saison und behält den Suchbegriff', async () => {
    const { onFilterChange, user } = setup({ ...DEFAULT_DESTINATION_FILTER, search: 'Kyoto' });

    await user.selectOptions(screen.getByRole('combobox', { name: 'Saison' }), 'Frühling');

    expect(onFilterChange).toHaveBeenCalledWith(
      expect.objectContaining({ search: 'Kyoto', season: 'Frühling' }),
    );
  });

  it('bietet „Filter zurücksetzen“ nur bei aktivem Filter an', () => {
    setup();

    expect(screen.queryByRole('button', { name: 'Filter zurücksetzen' })).not.toBeInTheDocument();
  });

  it('setzt alle Filter zurück', async () => {
    const { onFilterChange, user } = setup({ ...DEFAULT_DESTINATION_FILTER, search: 'Kyoto' });

    await user.click(screen.getByRole('button', { name: 'Filter zurücksetzen' }));

    expect(onFilterChange).toHaveBeenCalledWith(DEFAULT_DESTINATION_FILTER);
  });
});
