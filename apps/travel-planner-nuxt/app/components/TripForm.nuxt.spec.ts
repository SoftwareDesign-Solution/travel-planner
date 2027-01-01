/**
 * Komponententest für das Formular „Reise planen“: Datumsprüfung und Hinweis zu den Nächten.
 *
 * @remarks
 * Wie die übrigen Komponententests der Nuxt-App mit `mountSuspended`;
 * `flushPromises` wartet, bis Vue Hook Form geprüft und gerendert hat.
 *
 * @workshop nuxt
 * @exercise nuxt/25.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

/* Imports */
import { mountSuspended } from '@nuxt/test-utils/runtime';
import { flushPromises } from '@vue/test-utils';

import TripForm from './TripForm.vue';

/* Functions */
async function setup(props: Record<string, unknown> = {}) {
  const onSubmit = vi.fn();
  const wrapper = await mountSuspended(TripForm, {
    props: {
      defaultValues: { wishlistId: 3, startDate: '', endDate: '', notes: '' },
      today: '2026-12-23',
      duration: 5,
      onSubmit,
      ...props,
    },
  });
  return { wrapper, onSubmit };
}

/** Datumsfeld anhand der Beschriftung (Label → `for` → Feld). */
function field(wrapper: Awaited<ReturnType<typeof setup>>['wrapper'], label: string) {
  const id = wrapper
    .findAll('label')
    .find((item) => item.text() === label)!
    .attributes('for');
  return wrapper.find(`[id="${id}"]`);
}

describe('TripForm', () => {
  it('meldet Start in der Vergangenheit und Ende vor dem Start', async () => {
    const { wrapper, onSubmit } = await setup();

    await field(wrapper, 'Startdatum').setValue('2026-12-02');
    await field(wrapper, 'Enddatum').setValue('2026-11-28');
    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(wrapper.text()).toContain('Das Startdatum liegt in der Vergangenheit.');
    expect(wrapper.text()).toContain('Das Enddatum muss nach dem Startdatum liegen.');
    expect(wrapper.text()).toContain('Zeitraum bitte prüfen');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('zeigt die Nächte und vergleicht sie mit der empfohlenen Dauer', async () => {
    const { wrapper } = await setup({ duration: 7, durationMax: 10 });

    await field(wrapper, 'Startdatum').setValue('2027-04-12');
    await field(wrapper, 'Enddatum').setValue('2027-04-15');
    await flushPromises();

    expect(wrapper.text()).toContain('3 Nächte · kürzer als empfohlen (7–10 Tage)');
  });

  it('gibt gültige Eingaben als Rohwerte weiter (Notizen ungekürzt)', async () => {
    const { wrapper, onSubmit } = await setup();

    await field(wrapper, 'Startdatum').setValue('2027-04-12');
    await field(wrapper, 'Enddatum').setValue('2027-04-17');
    await field(wrapper, 'Notizen').setValue('  Tram 28  ');
    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(onSubmit).toHaveBeenCalledWith({
      wishlistId: 3,
      startDate: '2027-04-12',
      endDate: '2027-04-17',
      notes: '  Tram 28  ',
    });
  });

  it('lässt eine laufende Reise mit unverändertem Startdatum speichern', async () => {
    const { wrapper, onSubmit } = await setup({
      defaultValues: { wishlistId: 3, startDate: '2026-12-12', endDate: '2026-12-16', notes: '' },
      originalStartDate: '2026-12-12',
    });

    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(onSubmit).toHaveBeenCalled();
  });
});
