/**
 * Tests für DELETE /api/wishlist/:id.
 *
 * @workshop nuxt
 * @exercise nuxt/25.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

/* Imports */
import { hasTripsForWishlistEntry } from '../../services/trip.service';
import { removeFromWishlist } from '../../services/wishlist.service';
import { fakeEvent, type RouteError, TEST_USER } from '../../test/nitro-stubs';
import handler from './[id].delete';

vi.mock('../../services/wishlist.service', () => ({ removeFromWishlist: vi.fn() }));
vi.mock('../../services/trip.service', () => ({ hasTripsForWishlistEntry: vi.fn() }));

describe('DELETE /api/wishlist/:id', () => {
  it('entfernt einen eigenen Eintrag (204)', async () => {
    vi.mocked(removeFromWishlist).mockResolvedValue(true);
    const event = fakeEvent({ params: { id: '5' } });

    await handler(event as never);

    expect(removeFromWishlist).toHaveBeenCalledWith(5, TEST_USER.id);
    expect(event.status).toBe(204);
  });

  it('meldet fremde oder unbekannte Einträge mit 404', async () => {
    vi.mocked(removeFromWishlist).mockResolvedValue(false);

    await expect(handler(fakeEvent({ params: { id: '5' } }) as never)).rejects.toMatchObject({
      status: 404,
    } satisfies Partial<RouteError>);
  });

  it('lehnt eine ungültige ID ab, ohne die Datenbank zu fragen', async () => {
    await expect(handler(fakeEvent({ params: { id: 'abc' } }) as never)).rejects.toMatchObject({
      status: 404,
    });
    expect(removeFromWishlist).not.toHaveBeenCalled();
  });

  it('lässt Einträge mit geplanten Reisen stehen (409)', async () => {
    vi.mocked(hasTripsForWishlistEntry).mockResolvedValue(true);

    await expect(handler(fakeEvent({ params: { id: '5' } }) as never)).rejects.toMatchObject({
      status: 409,
      message: 'Für dieses Ziel sind noch Reisen geplant.',
    });
    expect(removeFromWishlist).not.toHaveBeenCalled();
  });

  it('meldet auch einen Fremdschlüssel-Fehler beim Löschen mit 409', async () => {
    vi.mocked(hasTripsForWishlistEntry).mockResolvedValue(false);
    vi.mocked(removeFromWishlist).mockRejectedValue(
      Object.assign(new Error('fk'), { cause: { code: '23503' } }),
    );

    await expect(handler(fakeEvent({ params: { id: '5' } }) as never)).rejects.toMatchObject({
      status: 409,
    });
  });
});
