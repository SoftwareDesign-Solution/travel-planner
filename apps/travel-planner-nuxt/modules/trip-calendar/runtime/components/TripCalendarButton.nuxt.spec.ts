/**
 * Komponententests für TripCalendarButton (Komponente und Composable aus dem Modul).
 *
 * @workshop nuxt
 * @exercise nuxt/25.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

/* Imports */
import { mountSuspended } from '@nuxt/test-utils/runtime';

import TripCalendarButton from './TripCalendarButton.vue';

describe('TripCalendarButton', () => {
  it('verlinkt die Kalender-Datei der Reise und folgt einer Änderung', async () => {
    const wrapper = await mountSuspended(TripCalendarButton, {
      props: { trip: { id: 5, title: 'Lissabon' } },
    });
    const link = wrapper.get('a');

    expect(link.attributes('href')).toBe('/api/trips/5/calendar.ics');
    expect(link.attributes('download')).toBeDefined();
    expect(link.attributes('aria-label')).toBe('In den Kalender: Reise nach Lissabon');

    await wrapper.setProps({ trip: { id: 6, title: 'Kyoto' } });
    expect(link.attributes('href')).toBe('/api/trips/6/calendar.ics');
  });
});
