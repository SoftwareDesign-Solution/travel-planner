/**
 * Komponententests für TravelPeriodCalendar (Bereichsauswahl und gesperrte Tage).
 *
 * @workshop nuxt
 * @exercise nuxt/25.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

import { mountSuspended } from '@nuxt/test-utils/runtime';

/* Imports */
import type { TravelPeriodSelection } from '#shared/schemas/travel-period.schema';

import TravelPeriodCalendar from './TravelPeriodCalendar.vue';

/* Constants */
const TODAY = '2027-04-10';

/* Functions */

/** Kalender, der seine Auswahl wie mit `v-model` zurückbekommt. */
async function mountCalendar(modelValue: TravelPeriodSelection = {}) {
  const wrapper = await mountSuspended(TravelPeriodCalendar, {
    props: {
      modelValue,
      today: TODAY,
      'onUpdate:modelValue': (value: TravelPeriodSelection) =>
        wrapper.setProps({ modelValue: value }),
    },
  });
  /** Klick mit Mauszeiger davor: Ohne ihn übergeht die Bibliothek das Ende des Zeitraums. */
  async function click(isoDate: string) {
    const day = wrapper.get(`[data-value="${isoDate}"]`);
    await day.trigger('mouseenter');
    await day.trigger('click');
  }
  return { wrapper, click, lastSelection: () => wrapper.emitted('update:modelValue')?.at(-1)?.[0] };
}

describe('TravelPeriodCalendar', () => {
  it('wählt mit zwei Klicks einen Zeitraum, auch rückwärts', async () => {
    const { click, lastSelection } = await mountCalendar();

    await click('2027-04-20');
    expect(lastSelection()).toEqual({ startDate: '2027-04-20', endDate: undefined });
    await click('2027-04-12');
    expect(lastSelection()).toEqual({ startDate: '2027-04-12', endDate: '2027-04-20' });
  });

  it('beginnt bei fertigem Zeitraum mit dem nächsten Klick neu', async () => {
    const { click, lastSelection } = await mountCalendar({
      startDate: '2027-04-12',
      endDate: '2027-04-20',
    });

    await click('2027-04-15');
    expect(lastSelection()).toEqual({ startDate: '2027-04-15', endDate: undefined });
  });

  it('sperrt vergangene Tage', async () => {
    const { wrapper, click, lastSelection } = await mountCalendar();

    expect(wrapper.get('[data-value="2027-04-09"]').attributes('aria-disabled')).toBe('true');
    await click('2027-04-09');
    expect(lastSelection()).toBeUndefined();
  });
});
