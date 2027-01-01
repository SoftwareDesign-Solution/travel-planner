/**
 * Tests für GET /api/wishlist/search.
 *
 * @workshop nuxt
 * @exercise nuxt/25.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

/* Imports */
import { DEFAULT_DESTINATION_FILTER } from '#shared/schemas/destination-filter.schema';

import { searchWishlist } from '../../services/wishlist.service';
import { fakeEvent, type RouteError, signOut, TEST_USER } from '../../test/nitro-stubs';
import handler from './search.get';

vi.mock('../../services/wishlist.service', () => ({ searchWishlist: vi.fn() }));

describe('GET /api/wishlist/search', () => {
  it('liefert ohne Suchparameter die erste Seite der eigenen Wishlist', async () => {
    vi.mocked(searchWishlist).mockResolvedValue({ items: [], total: 0 });

    await expect(handler(fakeEvent() as never)).resolves.toEqual({
      items: [],
      total: 0,
      page: 1,
      pageSize: 4,
    });

    expect(searchWishlist).toHaveBeenCalledWith(TEST_USER.id, DEFAULT_DESTINATION_FILTER, {
      page: 1,
      pageSize: 4,
    });
  });

  it('übergibt die geprüften Suchparameter an den Service', async () => {
    vi.mocked(searchWishlist).mockResolvedValue({ items: [], total: 0 });

    await handler(
      fakeEvent({
        query: { search: ' see ', tags: 'Strand,Kultur', sort: 'price', page: '2', pageSize: '8' },
      }) as never,
    );

    expect(searchWishlist).toHaveBeenCalledWith(
      TEST_USER.id,
      {
        ...DEFAULT_DESTINATION_FILTER,
        search: 'see',
        tags: ['Strand', 'Kultur'],
        sortField: 'price',
      },
      { page: 2, pageSize: 8 },
    );
  });

  it('ersetzt ungültige Werte der Pagination durch den Standard', async () => {
    vi.mocked(searchWishlist).mockResolvedValue({ items: [], total: 0 });

    await expect(
      handler(fakeEvent({ query: { page: 'abc', pageSize: '7' } }) as never),
    ).resolves.toMatchObject({ page: 1, pageSize: 4 });
  });

  it('lehnt ungültige Suchparameter mit 400 ab', async () => {
    await expect(
      handler(fakeEvent({ query: { season: 'Regenzeit' } }) as never),
    ).rejects.toMatchObject({ status: 400 } satisfies Partial<RouteError>);
    expect(searchWishlist).not.toHaveBeenCalled();
  });

  it('antwortet ohne Sitzung mit 401', async () => {
    signOut();

    await expect(handler(fakeEvent() as never)).rejects.toMatchObject({ status: 401 });
    expect(searchWishlist).not.toHaveBeenCalled();
  });
});
