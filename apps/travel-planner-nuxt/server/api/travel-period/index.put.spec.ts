/**
 * Tests für PUT /api/travel-period.
 *
 * @workshop nuxt
 * @exercise nuxt/25.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

/* Imports */
import { saveTravelPeriod } from '../../services/travel-period.service';
import { fakeEvent, signOut, TEST_USER } from '../../test/nitro-stubs';
import handler from './index.put';

vi.mock('../../services/travel-period.service', () => ({ saveTravelPeriod: vi.fn() }));

/* Constants */
const PERIOD = { startDate: '2026-12-28', endDate: '2027-01-04' };

beforeEach(() => {
  vi.useFakeTimers({ now: new Date(2026, 11, 24, 12) });
});

afterEach(() => {
  vi.useRealTimers();
});

describe('PUT /api/travel-period', () => {
  it('speichert den Zeitraum für den angemeldeten Benutzer', async () => {
    const response = await handler(fakeEvent({ body: PERIOD }) as never);

    expect(saveTravelPeriod).toHaveBeenCalledWith(TEST_USER.id, PERIOD);
    expect(response).toEqual({ period: PERIOD });
  });

  it('lehnt vergangene und verdrehte Zeiträume ab (422)', async () => {
    for (const body of [
      { ...PERIOD, startDate: '2026-12-23' },
      { ...PERIOD, endDate: PERIOD.startDate },
    ]) {
      await expect(handler(fakeEvent({ body }) as never)).rejects.toMatchObject({
        status: 422,
      });
    }
    expect(saveTravelPeriod).not.toHaveBeenCalled();
  });

  it('verlangt eine Anmeldung (401)', async () => {
    signOut();
    await expect(handler(fakeEvent({ body: PERIOD }) as never)).rejects.toMatchObject({
      status: 401,
    });
  });
});
