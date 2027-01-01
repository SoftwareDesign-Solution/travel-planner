/**
 * Tests für POST /api/trips.
 *
 * @workshop nuxt
 * @exercise nuxt/25.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

/* Imports */
import { toIsoDate } from '#shared/utils/iso-date';

import { createTrip } from '../../services/trip.service';
import { fakeEvent, type RouteError, TEST_USER } from '../../test/nitro-stubs';
import handler from './index.post';

vi.mock('../../services/trip.service', () => ({ createTrip: vi.fn() }));

/* Functions */

/** Datum in `days` Tagen als `JJJJ-MM-TT`. */
function inDays(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return toIsoDate(date);
}

describe('POST /api/trips', () => {
  it('plant eine Reise mit geprüften Werten (201)', async () => {
    vi.mocked(createTrip).mockResolvedValue({ id: 1 } as never);
    const event = fakeEvent({
      body: { wishlistId: 3, startDate: inDays(30), endDate: inDays(35), notes: '  Tram 28 ' },
    });

    await handler(event as never);

    expect(createTrip).toHaveBeenCalledWith(TEST_USER.id, {
      wishlistId: 3,
      startDate: inDays(30),
      endDate: inDays(35),
      notes: 'Tram 28',
    });
    expect(event.status).toBe(201);
  });

  it('prüft die Datumsregeln mit dem heutigen Tag des Servers (422)', async () => {
    const error = (await handler(
      fakeEvent({
        body: { wishlistId: 3, startDate: inDays(-3), endDate: inDays(-5), notes: '' },
      }) as never,
    ).catch((caught: unknown) => caught)) as RouteError;

    expect(error.status).toBe(422);
    expect(error.data?.fieldErrors).toEqual({
      startDate: 'Das Startdatum liegt in der Vergangenheit.',
      endDate: 'Das Enddatum muss nach dem Startdatum liegen.',
    });
    expect(createTrip).not.toHaveBeenCalled();
  });

  it('meldet einen fremden Wishlist-Eintrag mit 404', async () => {
    vi.mocked(createTrip).mockResolvedValue(null);

    await expect(
      handler(
        fakeEvent({
          body: { wishlistId: 99, startDate: inDays(30), endDate: inDays(35), notes: '' },
        }) as never,
      ),
    ).rejects.toMatchObject({ status: 404 });
  });
});
