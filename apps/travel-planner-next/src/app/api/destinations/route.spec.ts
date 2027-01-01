// @vitest-environment node
/**
 * Tests für GET /api/destinations mit ersetztem Destination-Service.
 *
 * @workshop next
 * @exercise next/24.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

/* Imports */
import { NextRequest } from 'next/server';
import { beforeEach, vi } from 'vitest';

import type { Destination } from '@/schemas/destination.schema';

import { getDestinations } from '@/services/destination.service';

import { GET } from './route';

/* Mocks */
vi.mock('server-only', () => ({}));
vi.mock('@/services/destination.service', () => ({ getDestinations: vi.fn() }));

/* Constants */
const LISBON = { id: 3, title: 'Lissabon', country: 'Portugal', season: 'Frühling', tags: ['Stadt'], price: 749 };
const GARDA = { id: 5, title: 'Gardasee', country: 'Italien', season: 'Sommer', tags: ['See'], price: 640 };

/* Functions */

/** Schickt eine Anfrage an den Handler. */
function get(query = '') {
  return GET(new NextRequest(`http://localhost/api/destinations${query}`));
}

beforeEach(() => {
  vi.mocked(getDestinations).mockResolvedValue([LISBON, GARDA] as Destination[]);
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
});

describe('GET /api/destinations', () => {
  it('liefert den Katalog nach Titel sortiert', async () => {
    const response = await get();

    expect(response.status).toBe(200);
    const destinations = (await response.json()) as Destination[];
    expect(destinations.map((destination) => destination.title)).toEqual(['Gardasee', 'Lissabon']);
  });

  it('filtert und sortiert wie die Übersicht', async () => {
    const response = await get('?season=Sommer&sort=price&dir=desc');

    const destinations = (await response.json()) as Destination[];
    expect(destinations.map((destination) => destination.id)).toEqual([5]);
  });

  it('ignoriert ungültige Werte', async () => {
    const response = await get('?season=Regenzeit');

    expect(await response.json()).toHaveLength(2);
  });

  it('antwortet mit 500, wenn die Datenbank nicht antwortet', async () => {
    vi.mocked(getDestinations).mockRejectedValue(new Error('connect ECONNREFUSED'));

    const response = await get();

    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({ error: 'Reiseziele konnten nicht geladen werden' });
  });
});
