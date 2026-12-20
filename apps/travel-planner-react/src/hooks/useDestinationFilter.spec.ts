/**
 * Tests für den Custom Hook useDestinationFilter.
 */

/* Imports */
import { act, renderHook } from '@testing-library/react';

import type { Destination } from '@/schemas/destination.schema';

import { DEFAULT_DESTINATION_FILTER } from '@/schemas/destination-filter.schema';

import { useDestinationFilter } from './useDestinationFilter';

/* Testdaten */
const card = (id: number, title: string, season: Destination['season'], tags: string[], price: number) =>
  ({ id, title, country: 'Land', description: 'Beschreibung', season, tags, price, duration: 5 }) as Destination;

const items = [
  card(1, 'Oslo', 'Winter', ['Stadt', 'Kultur'], 900),
  card(2, 'Lissabon', 'Frühling', ['Stadt'], 700),
  card(3, 'Kreta', 'Sommer', ['Strand'], 800),
];

describe('useDestinationFilter', () => {
  it('startet ohne Filter, nach Name sortiert, mit allen Tags', () => {
    const { result } = renderHook(() => useDestinationFilter(items));

    expect(result.current.filter).toEqual(DEFAULT_DESTINATION_FILTER);
    expect(result.current.visibleItems.map((item) => item.title)).toEqual(['Kreta', 'Lissabon', 'Oslo']);
    expect(result.current.availableTags).toEqual(['Kultur', 'Stadt', 'Strand']);
    expect(result.current.hasNoMatches).toBe(false);
  });

  it('filtert, behält die Tags und setzt zurück', () => {
    const { result } = renderHook(() => useDestinationFilter(items));

    act(() => result.current.setFilter({ ...result.current.filter, tags: ['Stadt'], sortField: 'price' }));
    expect(result.current.visibleItems.map((item) => item.title)).toEqual(['Lissabon', 'Oslo']);
    expect(result.current.availableTags).toHaveLength(3);

    act(() => result.current.setFilter({ ...result.current.filter, search: 'nirgendwo' }));
    expect(result.current.hasNoMatches).toBe(true);

    act(() => result.current.resetFilter());
    expect(result.current.filter).toEqual(DEFAULT_DESTINATION_FILTER);
    expect(result.current.visibleItems).toHaveLength(3);
  });

  it('meldet bei leerer Liste keine fehlenden Treffer', () => {
    const { result } = renderHook(() => useDestinationFilter([]));
    expect(result.current.hasNoMatches).toBe(false);
  });
});
