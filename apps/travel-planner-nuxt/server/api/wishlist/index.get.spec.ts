/**
 * Tests für GET /api/wishlist.
 */

/* Imports */
import { DEFAULT_DESTINATION_FILTER } from '#shared/schemas/destination-filter.schema';

import { searchWishlist } from '../../services/wishlist.service';
import { fakeEvent, type RouteError, signOut, TEST_USER } from '../../test/nitro-stubs';
import handler from './index.get';

vi.mock('../../services/wishlist.service', () => ({ searchWishlist: vi.fn() }));

describe('GET /api/wishlist', () => {
  it('liefert ohne Suchparameter die ganze Wishlist des angemeldeten Benutzers', async () => {
    vi.mocked(searchWishlist).mockResolvedValue([]);

    await handler(fakeEvent() as never);

    expect(searchWishlist).toHaveBeenCalledWith(TEST_USER.id, DEFAULT_DESTINATION_FILTER);
  });

  it('übergibt die geprüften Suchparameter an den Service', async () => {
    vi.mocked(searchWishlist).mockResolvedValue([]);

    await handler(
      fakeEvent({ query: { search: ' see ', tags: 'Strand,Kultur', sort: 'price' } }) as never,
    );

    expect(searchWishlist).toHaveBeenCalledWith(TEST_USER.id, {
      ...DEFAULT_DESTINATION_FILTER,
      search: 'see',
      tags: ['Strand', 'Kultur'],
      sortField: 'price',
    });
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
