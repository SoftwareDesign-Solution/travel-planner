/**
 * Tests für GET /api/trips/:id/calendar.ics.
 *
 * @workshop nuxt
 * @exercise nuxt/25.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

/* Imports */
import { getTrip } from '../../../../server/services/trip.service';
import { fakeEvent, signOut, TEST_USER } from '../../../../server/test/nitro-stubs';
import handler from './calendar.get';

vi.mock('../../../../server/services/trip.service', () => ({ getTrip: vi.fn() }));

/** Ersetzt `useRuntimeConfig` von Nitro; den Wert schreibt sonst das Modul. */
vi.stubGlobal('useRuntimeConfig', () => ({ tripCalendar: { productName: 'Testplaner' } }));

describe('GET /api/trips/:id/calendar.ics', () => {
  it('liefert die eigene Reise als Kalender-Datei', async () => {
    vi.mocked(getTrip).mockResolvedValue({
      id: 5,
      title: 'Lissabon',
      country: 'Portugal',
      startDate: '2027-04-12',
      endDate: '2027-04-17',
    } as never);
    const event = fakeEvent({ params: { id: '5' } });

    const calendar = await handler(event as never);

    expect(getTrip).toHaveBeenCalledWith(5, TEST_USER.id);
    expect(event.headers).toEqual({
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': 'attachment; filename="reise-lissabon-2027-04-12.ics"',
    });
    expect(calendar).toContain('PRODID:-//Testplaner//DE');
    expect(calendar).toContain('DTSTART;VALUE=DATE:20270412');
    expect(calendar).toContain('DTEND;VALUE=DATE:20270418');
  });

  it('verlangt eine Anmeldung (401)', async () => {
    signOut();

    await expect(handler(fakeEvent({ params: { id: '5' } }) as never)).rejects.toMatchObject({
      status: 401,
    });
    expect(getTrip).not.toHaveBeenCalled();
  });

  it('meldet fremde oder unbekannte Reisen mit 404', async () => {
    vi.mocked(getTrip).mockResolvedValue(null);

    await expect(handler(fakeEvent({ params: { id: '5' } }) as never)).rejects.toMatchObject({
      status: 404,
    });
    expect(getTrip).toHaveBeenCalledWith(5, TEST_USER.id);
  });

  it('meldet eine ungültige ID mit 404, ohne die Datenbank zu fragen', async () => {
    await expect(handler(fakeEvent({ params: { id: 'abc' } }) as never)).rejects.toMatchObject({
      status: 404,
    });
    expect(getTrip).not.toHaveBeenCalled();
  });
});
