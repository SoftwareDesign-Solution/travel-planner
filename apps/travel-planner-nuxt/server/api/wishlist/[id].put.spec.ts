/**
 * Tests für PUT /api/wishlist/:id.
 *
 * @workshop nuxt
 * @exercise nuxt/25.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

/* Imports */
import { replaceWishlistEntry } from '../../services/wishlist.service';
import { fakeEvent, type RouteError, TEST_USER } from '../../test/nitro-stubs';
import handler from './[id].put';

vi.mock('../../services/wishlist.service', () => ({ replaceWishlistEntry: vi.fn() }));

/* Constants */

const VALUES = {
  title: 'Gardasee',
  country: 'Italien',
  description: 'Segeln, Baden und Pasta am größten See Italiens.',
  season: 'Sommer',
  tags: 'See',
  price: 640,
  duration: 7,
  imageUrl: 'https://images.unsplash.com/photo-1',
};

describe('PUT /api/wishlist/:id', () => {
  it('speichert die geprüften Werte für den eigenen Eintrag', async () => {
    vi.mocked(replaceWishlistEntry).mockResolvedValue({ id: 5 } as never);

    await handler(fakeEvent({ params: { id: '5' }, body: VALUES }) as never);

    expect(replaceWishlistEntry).toHaveBeenCalledWith(
      5,
      TEST_USER.id,
      expect.objectContaining({ title: 'Gardasee', tags: ['See'] }),
    );
    // Ohne Höchstdauer fehlt das Feld; replaceWishlistEntry schreibt dann NULL
    expect(vi.mocked(replaceWishlistEntry).mock.calls[0]?.[2]).not.toHaveProperty('durationMax');
  });

  it('meldet fremde Einträge mit 404', async () => {
    vi.mocked(replaceWishlistEntry).mockResolvedValue(null);

    await expect(
      handler(fakeEvent({ params: { id: '5' }, body: VALUES }) as never),
    ).rejects.toMatchObject({ status: 404 } satisfies Partial<RouteError>);
  });

  it('prüft die Werte mit dem Formularschema (422)', async () => {
    await expect(
      handler(fakeEvent({ params: { id: '5' }, body: { ...VALUES, price: -1 } }) as never),
    ).rejects.toMatchObject({ status: 422 });
    expect(replaceWishlistEntry).not.toHaveBeenCalled();
  });
});
