/**
 * Tests für PUT /api/trips/:id.
 *
 * @workshop nuxt
 * @exercise nuxt/25.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

/* Imports */
import { toIsoDate } from '#shared/utils/iso-date';

import { getTrip, updateTrip } from '../../services/trip.service';
import { fakeEvent, type RouteError, TEST_USER } from '../../test/nitro-stubs';
import handler from './[id].put';

vi.mock('../../services/trip.service', () => ({ getTrip: vi.fn(), updateTrip: vi.fn() }));

/* Functions */

/** Datum in `days` Tagen als `JJJJ-MM-TT`. */
function inDays(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return toIsoDate(date);
}

describe('PUT /api/trips/:id', () => {
  it('speichert eine laufende Reise mit unverändertem Startdatum', async () => {
    vi.mocked(getTrip).mockResolvedValue({ id: 5, startDate: inDays(-1) } as never);
    vi.mocked(updateTrip).mockResolvedValue({ id: 5 } as never);

    await handler(
      fakeEvent({
        params: { id: '5' },
        body: { wishlistId: 3, startDate: inDays(-1), endDate: inDays(4), notes: '' },
      }) as never,
    );

    expect(getTrip).toHaveBeenCalledWith(5, TEST_USER.id);
    expect(updateTrip).toHaveBeenCalledWith(
      5,
      TEST_USER.id,
      expect.objectContaining({ endDate: inDays(4) }),
    );
  });

  it('lehnt ein geändertes Startdatum in der Vergangenheit ab (422)', async () => {
    vi.mocked(getTrip).mockResolvedValue({ id: 5, startDate: inDays(-1) } as never);

    const error = (await handler(
      fakeEvent({
        params: { id: '5' },
        body: { wishlistId: 3, startDate: inDays(-2), endDate: inDays(4), notes: '' },
      }) as never,
    ).catch((caught: unknown) => caught)) as RouteError;

    expect(error.status).toBe(422);
    expect(updateTrip).not.toHaveBeenCalled();
  });

  it('meldet fremde oder unbekannte Reisen mit 404', async () => {
    vi.mocked(getTrip).mockResolvedValue(null);

    await expect(
      handler(fakeEvent({ params: { id: '5' }, body: {} }) as never),
    ).rejects.toMatchObject({ status: 404 });
    expect(updateTrip).not.toHaveBeenCalled();
  });
});
