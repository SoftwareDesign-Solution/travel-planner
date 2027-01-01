/**
 * Komponententests für EditDeleteActions (Löschen mit Rückfrage in der Karte).
 *
 * @workshop nuxt
 * @exercise nuxt/25.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

/* Imports */
import { mountSuspended } from '@nuxt/test-utils/runtime';

import EditDeleteActions from './EditDeleteActions.vue';

describe('EditDeleteActions', () => {
  it('fragt vor dem Löschen nach und meldet erst die Bestätigung', async () => {
    const wrapper = await mountSuspended(EditDeleteActions, { props: { title: 'Kyoto' } });

    await wrapper.get('[aria-label="Kyoto löschen"]').trigger('click');
    expect(wrapper.text()).toContain('Wirklich entfernen?');
    expect(wrapper.emitted('delete')).toBeUndefined();

    const confirm = wrapper.findAll('button').find((button) => button.text() === 'Entfernen');
    await confirm?.trigger('click');
    expect(wrapper.emitted('delete')).toHaveLength(1);
  });

  it('bricht die Rückfrage ohne Löschen ab', async () => {
    const wrapper = await mountSuspended(EditDeleteActions, { props: { title: 'Kyoto' } });

    await wrapper.get('[aria-label="Kyoto löschen"]').trigger('click');
    const cancel = wrapper.findAll('button').find((button) => button.text() === 'Abbrechen');
    await cancel?.trigger('click');

    expect(wrapper.text()).not.toContain('Wirklich entfernen?');
    expect(wrapper.emitted('delete')).toBeUndefined();
  });

  it('sperrt „Bearbeiten“, solange es nicht freigegeben ist', async () => {
    const locked = await mountSuspended(EditDeleteActions, { props: { title: 'Kyoto' } });
    const editable = await mountSuspended(EditDeleteActions, {
      props: { title: 'Kyoto', editable: true },
    });

    expect(locked.get('[aria-label="Kyoto bearbeiten"]').attributes('disabled')).toBeDefined();
    await editable.get('[aria-label="Kyoto bearbeiten"]').trigger('click');
    expect(editable.emitted('edit')).toHaveLength(1);
  });

  it('zeigt „Wird entfernt …“ während des Löschens', async () => {
    const wrapper = await mountSuspended(EditDeleteActions, {
      props: { title: 'Kyoto', deleting: true },
    });

    const button = wrapper.get('[aria-label="Kyoto löschen"]');
    expect(button.text()).toBe('Wird entfernt …');
    expect(button.attributes('disabled')).toBeDefined();
  });
});
