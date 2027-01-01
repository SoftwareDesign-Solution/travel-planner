/**
 * Tests für POST /api/wishlist (Reiseziel merken, eigenen Eintrag anlegen).
 *
 * @workshop nuxt
 * @exercise nuxt/25.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

/* Imports */
import { addHighlightImages } from '../../ai/highlight-images';
import { addToWishlist, createOwnWishlistEntry } from '../../services/wishlist.service';
import { fakeEvent, type FakeEvent, type RouteError, signOut, TEST_USER } from '../../test/nitro-stubs';
import handler from './index.post';

vi.mock('../../services/wishlist.service', () => ({
  addToWishlist: vi.fn(),
  createOwnWishlistEntry: vi.fn(),
}));
// Keine echte Bildsuche
vi.mock('../../ai/highlight-images', () => ({ addHighlightImages: vi.fn() }));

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
      status: 404,
    } satisfies Partial<RouteError>);
  });

  it('legt einen eigenen Eintrag an und wandelt die Tags erst auf dem Server um', async () => {
    vi.mocked(createOwnWishlistEntry).mockResolvedValue({ id: 2 } as never);

    await post(fakeEvent({ body: OWN_ENTRY }));

    expect(createOwnWishlistEntry).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'Gardasee', tags: ['See', 'Sport'] }),
      TEST_USER.id,
      undefined,
    );
    expect(addHighlightImages).not.toHaveBeenCalled();
  });

  it('speichert Slug und Zusatzinformationen eines KI-Vorschlags', async () => {
    const details = {
      flightTime: null,
      language: 'Italienisch',
      monthlyRatings: null,
      priceDescription: null,
      costs: [],
      coordinates: null,
      highlights: [],
    };
    const saved = { ...details, similarDestinationIds: [] };
    vi.mocked(addHighlightImages).mockResolvedValue(saved);
    vi.mocked(createOwnWishlistEntry).mockResolvedValue({ id: 3 } as never);

    await post(fakeEvent({ body: { ...OWN_ENTRY, extras: { slug: 'gardasee-it', details } } }));

    expect(createOwnWishlistEntry).toHaveBeenCalledWith(
      expect.not.objectContaining({ extras: expect.anything() }),
      TEST_USER.id,
      { slug: 'gardasee-it', details: saved },
    );
  });

  it('speichert ohne Detailseite, wenn die Zusatzinformationen unbrauchbar sind', async () => {
    vi.mocked(createOwnWishlistEntry).mockResolvedValue({ id: 4 } as never);

    const extras = { slug: 'gardasee-it', details: { language: 'x'.repeat(500) } };
    await post(fakeEvent({ body: { ...OWN_ENTRY, extras } }));

    expect(createOwnWishlistEntry).toHaveBeenCalledWith(
      expect.anything(),
      TEST_USER.id,
      undefined,
    );
  });

  it('prüft eigene Einträge mit dem Formularschema (422)', async () => {
    await expect(post(fakeEvent({ body: { ...OWN_ENTRY, title: '' } }))).rejects.toMatchObject({
      status: 422,
      data: { fieldErrors: { title: 'Bitte gib einen Titel ein.' } },
    });
  });

  it('verlangt eine Anmeldung (401)', async () => {
    signOut();

    await expect(post(fakeEvent({ body: { destinationId: 3 } }))).rejects.toMatchObject({
      status: 401,
    });
    expect(addToWishlist).not.toHaveBeenCalled();
  });
});
