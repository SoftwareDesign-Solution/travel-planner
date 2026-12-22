/**
 * Tests für POST /api/wishlist (Reiseziel merken, eigenen Eintrag anlegen).
 */

/* Imports */
import { fakeEvent, type FakeEvent, type RouteError, signOut, TEST_USER } from '../../test/nitro-stubs';

import { addToWishlist, createOwnWishlistEntry } from '../../services/wishlist.service';
import handler from './index.post';

vi.mock('../../services/wishlist.service', () => ({
  addToWishlist: vi.fn(),
  createOwnWishlistEntry: vi.fn(),
}));

/* Constants */

const OWN_ENTRY = {
  title: 'Gardasee',
  country: 'Italien',
  description: 'Segeln, Baden und Pasta am größten See Italiens.',
  season: 'Sommer',
  tags: 'See, Sport',
  price: 640,
  duration: 7,
  imageUrl: 'https://images.unsplash.com/photo-1',
};

/* Helpers */

const post = (event: FakeEvent) => handler(event as never);

describe('POST /api/wishlist', () => {
  it('merkt ein Reiseziel für den angemeldeten Benutzer (201)', async () => {
    vi.mocked(addToWishlist).mockResolvedValue({ id: 1 } as never);
    const event = fakeEvent({ body: { destinationId: 3 } });

    await post(event);

    expect(addToWishlist).toHaveBeenCalledWith(3, TEST_USER.id);
    expect(event.status).toBe(201);
  });

  it('antwortet mit 404, wenn es das Reiseziel nicht gibt', async () => {
    vi.mocked(addToWishlist).mockResolvedValue(null);

    await expect(post(fakeEvent({ body: { destinationId: 999 } }))).rejects.toMatchObject({
      statusCode: 404,
    } satisfies Partial<RouteError>);
  });

  it('legt einen eigenen Eintrag an und wandelt die Tags erst auf dem Server um', async () => {
    vi.mocked(createOwnWishlistEntry).mockResolvedValue({ id: 2 } as never);

    await post(fakeEvent({ body: OWN_ENTRY }));

    expect(createOwnWishlistEntry).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'Gardasee', tags: ['See', 'Sport'] }),
      TEST_USER.id,
    );
  });

  it('prüft eigene Einträge mit dem Formularschema (422)', async () => {
    await expect(post(fakeEvent({ body: { ...OWN_ENTRY, title: '' } }))).rejects.toMatchObject({
      statusCode: 422,
      data: { fieldErrors: { title: 'Bitte gib einen Titel ein.' } },
    });
  });

  it('verlangt eine Anmeldung (401)', async () => {
    signOut();

    await expect(post(fakeEvent({ body: { destinationId: 3 } }))).rejects.toMatchObject({
      statusCode: 401,
    });
    expect(addToWishlist).not.toHaveBeenCalled();
  });
});
