/**
 * Tests für GET /api/wishlist.
 *
 * @workshop nuxt
 * @exercise nuxt/25.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

/* Imports */
import { getWishlist } from '../../services/wishlist.service';
import { fakeEvent, signOut, TEST_USER } from '../../test/nitro-stubs';
import handler from './index.get';

vi.mock('../../services/wishlist.service', () => ({ getWishlist: vi.fn() }));

describe('GET /api/wishlist', () => {
  it('liefert die ganze Wishlist des angemeldeten Benutzers', async () => {
    vi.mocked(getWishlist).mockResolvedValue([]);

    await expect(handler(fakeEvent() as never)).resolves.toEqual([]);
    expect(getWishlist).toHaveBeenCalledWith(TEST_USER.id);
  });

  it('antwortet ohne Sitzung mit 401', async () => {
    signOut();

    await expect(handler(fakeEvent() as never)).rejects.toMatchObject({ status: 401 });
    expect(getWishlist).not.toHaveBeenCalled();
  });
});
