/**
 * Integrationstest der Katalogseite: Laden, Suche, Filter und Sortierung zusammen.
 *
 * @remarks
 * Echte Seite mit Store, Thunk und Filterfunktionen; nur die Antwort der
 * Mock-API ist ersetzt (`apiClient.get`).
 */

/* Imports */
import { screen, within } from '@testing-library/react';

import type { Destination } from '@/schemas/destination.schema';

import { apiClient } from '@/services/api-client';
import { renderWithProviders } from '@/test-utils';

import { DestinationsPage } from './DestinationsPage';

/* Constants */

/** Nur die Felder, die Karte und Filter nutzen. */
const createDestination = (
  id: number,
  title: string,
  season: Destination['season'],
  tags: string[],
  price: number,
): Destination =>
  ({
    id,
    slug: `${title.toLowerCase()}-xx`,
    title,
    country: 'Testland',
    description: `Beschreibung von ${title}`,
    season,
    tags,
    price,
    duration: 5,
    imageUrl: `https://example.com/${id}.jpg`,
  }) as Destination;

const destinations = [
  createDestination(1, 'Lissabon', 'Frühling', ['Städtereise', 'Meer'], 749),
  createDestination(2, 'Kreta', 'Sommer', ['Strand', 'Meer'], 899),
  createDestination(3, 'Edinburgh', 'Herbst', ['Städtereise', 'Kultur'], 699),
];

/* Functions */

/** Titel der angezeigten Karten in Reihenfolge. */
function visibleTitles() {
  return screen
    .getAllByRole('article')
    .map((card) => within(card).getByRole('heading').textContent);
}

async function setup() {
  vi.spyOn(apiClient, 'get').mockResolvedValue({ data: destinations });
  const result = renderWithProviders(<DestinationsPage />, { route: '/destinations' });
  // Warten, bis die Karten aus der (gemockten) API da sind
  await screen.findAllByRole('article');
  return result;
}

describe('DestinationsPage – Suche, Filter und Sortierung', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('zeigt alle Reiseziele nach Name sortiert', async () => {
    await setup();

    expect(visibleTitles()).toEqual([
      'Edinburgh, Testland',
      'Kreta, Testland',
      'Lissabon, Testland',
    ]);
  });

  it('filtert per Suche, Saison und Tag', async () => {
    const { user } = await setup();

    await user.type(screen.getByRole('searchbox', { name: 'Ziel suchen' }), 'lis');
    expect(visibleTitles()).toEqual(['Lissabon, Testland']);

    await user.clear(screen.getByRole('searchbox', { name: 'Ziel suchen' }));
    await user.selectOptions(screen.getByRole('combobox', { name: 'Saison' }), 'Sommer');
    expect(visibleTitles()).toEqual(['Kreta, Testland']);

    await user.selectOptions(screen.getByRole('combobox', { name: 'Saison' }), '');
    await user.click(screen.getByRole('button', { name: 'Städtereise' }));
    expect(visibleTitles()).toEqual(['Edinburgh, Testland', 'Lissabon, Testland']);
  });

  it('sortiert nach Preis absteigend', async () => {
    const { user } = await setup();

    await user.selectOptions(screen.getByRole('combobox', { name: 'Sortieren nach' }), 'price');
    await user.click(screen.getByRole('button', { name: /Sortierrichtung/ }));

    expect(visibleTitles()).toEqual([
      'Kreta, Testland',
      'Lissabon, Testland',
      'Edinburgh, Testland',
    ]);
  });

  it('zeigt ohne Treffer den Leerzustand und setzt die Filter zurück', async () => {
    const { user } = await setup();

    await user.type(screen.getByRole('searchbox', { name: 'Ziel suchen' }), 'Atlantis');
    expect(screen.getByRole('heading', { name: 'Keine passenden Reiseziele' })).toBeVisible();

    // Zwei Reset-Buttons (Filterleiste und Leerzustand); der im Leerzustand reicht
    const [, resetInEmptyState] = screen.getAllByRole('button', { name: 'Filter zurücksetzen' });
    await user.click(resetInEmptyState!);

    expect(visibleTitles()).toHaveLength(3);
    expect(screen.getByRole('searchbox', { name: 'Ziel suchen' })).toHaveValue('');
  });
});
