/**
 * Tests für die Abfrage der Wishlist mit nachgebautem Drizzle-Client, ohne Datenbank.
 *
 * @workshop next
 * @exercise next/24.3 Suchkomponente automatisiert testen\Abfrage der Wishlist testen
 */

/* Imports */
import { DEFAULT_DESTINATION_FILTER } from '@/schemas/destination-filter.schema';
import { db, mockResults, queries, resetDb, sqlOf } from '@/test/mock-db';

import { getWishlistPage } from './wishlist.service';

/* Mocks */
vi.mock('server-only', () => ({}));
vi.mock('next/cache', () => ({ cacheLife: vi.fn(), cacheTag: vi.fn() }));
vi.mock('@/db/drizzle/client', () => import('@/test/mock-db'));

/* Constants */
const USER_ID = 7;

describe('getWishlistPage', () => {
  beforeEach(() => {
    resetDb();
    // Ergebnisse der beiden Abfragen: Einträge der Seite und Anzahl
    mockResults([], 0);
  });

  it('sucht nur in den Einträgen des Benutzers', async () => {
    await getWishlistPage(
      USER_ID,
      { ...DEFAULT_DESTINATION_FILTER, search: 'Kyoto' },
      { page: 1, pageSize: 4 },
    );

    const { sql, params } = sqlOf(queries[0]);
    // Die Bedingung mit user_id steht vor der Klammer mit den drei Textfeldern
    expect(sql).toMatch(/^\("wishlist"\."user_id" = \$1 and \(/);
    expect(params).toEqual([USER_ID, '%Kyoto%', '%Kyoto%', '%Kyoto%']);
  });

  it.each([
    ['%', String.raw`%\%%`],
    ['_', String.raw`%\_%`],
    ["O'Reilly", "%O'Reilly%"],
  ])('behandelt „%s“ als normalen Text', async (search, pattern) => {
    await getWishlistPage(
      USER_ID,
      { ...DEFAULT_DESTINATION_FILTER, search },
      { page: 1, pageSize: 4 },
    );

    expect(sqlOf(queries[0]).params).toContain(pattern);
  });

  it('zählt mit derselben Bedingung, mit der es die Einträge lädt', async () => {
    await getWishlistPage(
      USER_ID,
      { ...DEFAULT_DESTINATION_FILTER, season: 'Sommer' },
      { page: 1, pageSize: 4 },
    );

    const [condition] = queries[0].where.mock.lastCall ?? [];
    expect(db.$count).toHaveBeenCalledWith(expect.anything(), condition);
  });

  it('überspringt die Einträge der vorherigen Seiten', async () => {
    await getWishlistPage(USER_ID, DEFAULT_DESTINATION_FILTER, { page: 3, pageSize: 4 });

    expect(queries[0].limit).toHaveBeenCalledWith(4);
    expect(queries[0].offset).toHaveBeenCalledWith(8);
  });
});
