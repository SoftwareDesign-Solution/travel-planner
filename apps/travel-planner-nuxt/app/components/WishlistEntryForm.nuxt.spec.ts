/**
 * Komponententests für WishlistEntryForm (Validierung mit Vue Hook Form und Zod).
 *
 * @workshop nuxt
 * @exercise nuxt/25.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

/* Imports */
import { mountSuspended } from '@nuxt/test-utils/runtime';
import { flushPromises, type VueWrapper } from '@vue/test-utils';

import WishlistEntryForm from './WishlistEntryForm.vue';

/* Helpers */

/** Feld über seine sichtbare Beschriftung finden (`<label for>` → `id`). */
function field(wrapper: VueWrapper, label: string) {
  const labelElement = wrapper.findAll('label').find((element) => element.text().startsWith(label));
  return wrapper.get(`[id="${labelElement?.attributes('for')}"]`);
}

/** Formular absenden und auf die asynchrone Prüfung warten. */
async function submit(wrapper: VueWrapper) {
  await wrapper.get('form').trigger('submit');
  await flushPromises();
}

describe('WishlistEntryForm', () => {
  it('meldet Pflichtfelder und speichert nichts', async () => {
    const onSubmit = vi.fn();
    const wrapper = await mountSuspended(WishlistEntryForm, {
      props: { submitLabel: 'Speichern', onSubmit },
    });

    await submit(wrapper);

    expect(wrapper.text()).toContain('Bitte gib einen Titel ein.');
    expect(wrapper.text()).toContain('Bitte gib ein Land ein.');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('gibt gültige Eingaben als Rohwerte weiter (Tags noch als Text)', async () => {
    const onSubmit = vi.fn();
    const wrapper = await mountSuspended(WishlistEntryForm, {
      props: { submitLabel: 'Speichern', onSubmit },
    });

    await field(wrapper, 'Titel').setValue('Gardasee');
    await field(wrapper, 'Land').setValue('Italien');
    await field(wrapper, 'Beschreibung').setValue('Segeln, Baden und Pasta am größten See Italiens.');
    await field(wrapper, 'Dauer (Tage)').setValue('7');
    await field(wrapper, 'Preis ab').setValue('640');
    await field(wrapper, 'Tags').setValue('See, Sport');
    await field(wrapper, 'Bild-URL').setValue('https://images.unsplash.com/photo-1');
    await submit(wrapper);

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'Gardasee', tags: 'See, Sport', duration: 7, price: 640 }),
    );
  });

  it('zeigt einen Fehler vom Server über dem Formular', async () => {
    const wrapper = await mountSuspended(WishlistEntryForm, {
      props: { submitLabel: 'Speichern', onSubmit: vi.fn(), formError: 'Bitte prüfe deine Eingaben.' },
    });

    expect(wrapper.get('[role="alert"]').text()).toBe('Bitte prüfe deine Eingaben.');
  });
});
