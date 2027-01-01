/**
 * Tests für den Destination-Service mit nachgebautem Drizzle-Client – ohne Datenbank.
 *
 * @workshop next
 * @exercise next/24.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

/* Imports */
import { beforeEach, vi } from 'vitest';

import { destinations } from '@/db/drizzle/schemas/destinations';
import { db, mockResults, queries, resetDb, sqlOf } from '@/test/mock-db';

import {
  getDestinationById,
  getDestinationBySlug,
  getDestinations,
  getDestinationsByIds,
  toDestination,
} from './destination.service';

/* Mocks */
vi.mock('server-only', () => ({}));
vi.mock('next/cache', () => ({ cacheLife: vi.fn(), cacheTag: vi.fn() }));
vi.mock('@/db/drizzle/client', () => import('@/test/mock-db'));

/* Constants */

/** Zeile der Tabelle `destinations`, wie Drizzle sie liefert. */
const LISBON = {
  id: 3,
  slug: 'lissabon-pt',
  title: 'Lissabon',
  description: 'Altstadt, Aussichtspunkte und Fado',
  country: 'Portugal',
  season: 'Frühling',
  tags: ['Stadt', 'Kultur'],
  price: 749,
  duration: 4,
  durationMax: null,
  imageUrl: 'https://example.com/lissabon.jpg',
  details: {
    flightTime: 'ca. 3 h',
    language: 'Portugiesisch',
    monthlyRatings: [3, 3, 4, 4, 5, 5, 5, 5, 5, 4, 3, 3],
    priceDescription: 'Flug und Hotel',
    costs: [],
    coordinates: { latitude: 38.72, longitude: -9.14 },
    highlights: [],
    similarDestinationIds: [5],
  },
};

const PORTO = { ...LISBON, id: 5, slug: 'porto-pt', title: 'Porto', durationMax: 6 };

beforeEach(() => {
  resetDb();
});

describe('toDestination', () => {
  it('lässt eine leere Höchstdauer weg', () => {
    expect(toDestination(LISBON)).not.toHaveProperty('durationMax');
    expect(toDestination(PORTO).durationMax).toBe(6);
  });

  it('lehnt unvollständige Details ab', () => {
    expect(() => toDestination({ ...LISBON, details: {} })).toThrow();
  });
});

describe('getDestinations', () => {
  it('lädt den Katalog nach ID sortiert', async () => {
    mockResults([LISBON, PORTO]);

    const result = await getDestinations();

    expect(result.map((destination) => destination.slug)).toEqual(['lissabon-pt', 'porto-pt']);
    expect(queries[0].from).toHaveBeenCalledWith(destinations);
    expect(queries[0].orderBy).toHaveBeenCalledOnce();
  });
});

describe('getDestinationById', () => {
  it('sucht nach der ID', async () => {
    mockResults([LISBON]);

    await expect(getDestinationById(3)).resolves.toMatchObject({ id: 3, title: 'Lissabon' });
    expect(sqlOf(queries[0])).toEqual({ sql: '"destinations"."id" = $1', params: [3] });
  });

  it('liefert null für unbekannte IDs', async () => {
    mockResults([]);

    await expect(getDestinationById(99)).resolves.toBeNull();
  });
});

describe('getDestinationBySlug', () => {
  it('sucht nach der URL-Kennung', async () => {
    mockResults([LISBON]);

    await expect(getDestinationBySlug('lissabon-pt')).resolves.toMatchObject({ id: 3 });
    expect(sqlOf(queries[0])).toEqual({
      sql: '"destinations"."slug" = $1',
      params: ['lissabon-pt'],
    });
  });

  it('liefert null für unbekannte Kennungen', async () => {
    mockResults([]);

    await expect(getDestinationBySlug('atlantis-xx')).resolves.toBeNull();
  });
});

describe('getDestinationsByIds', () => {
  it('fragt ohne IDs gar nicht erst die Datenbank', async () => {
    await expect(getDestinationsByIds([])).resolves.toEqual([]);
    expect(db.select).not.toHaveBeenCalled();
  });

  it('liefert die Treffer in der Reihenfolge der IDs, unbekannte fehlen', async () => {
    // Die Datenbank garantiert keine Reihenfolge
    mockResults([LISBON, PORTO]);

    const result = await getDestinationsByIds([5, 99, 3]);

    expect(result.map((destination) => destination.id)).toEqual([5, 3]);
    expect(sqlOf(queries[0])).toEqual({
      sql: '"destinations"."id" in ($1, $2, $3)',
      params: [5, 99, 3],
    });
  });
});
