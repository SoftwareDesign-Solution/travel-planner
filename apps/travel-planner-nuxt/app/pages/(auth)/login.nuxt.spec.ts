/**
 * Seitentest für die Login-Seite (Validierung vor dem Absenden).
 */

/* Imports */
import { mountSuspended, registerEndpoint } from '@nuxt/test-utils/runtime';
import { flushPromises } from '@vue/test-utils';

import LoginPage from './login.vue';

describe('Login-Seite', () => {
  it('prüft die Eingaben, bevor sie den Server fragt', async () => {
    const login = vi.fn(() => ({}));
    registerEndpoint('/api/auth/login', { method: 'POST', handler: login });
    const wrapper = await mountSuspended(LoginPage);

    await wrapper.get('form').trigger('submit');
    await flushPromises();

    expect(wrapper.text()).toContain('Bitte gib dein Passwort ein.');
    expect(login).not.toHaveBeenCalled();
  });

  it('zeigt die Meldung des Servers bei falschen Zugangsdaten', async () => {
    registerEndpoint('/api/auth/login', {
      method: 'POST',
      handler: () => {
        throw createError({ statusCode: 401, statusMessage: 'E-Mail oder Passwort ist falsch.' });
      },
    });
    const wrapper = await mountSuspended(LoginPage);

    await wrapper.get('input[type="email"]').setValue('ada@example.com');
    await wrapper.get('input[type="password"]').setValue('falsch');
    await wrapper.get('form').trigger('submit');
    await flushPromises();

    expect(wrapper.text()).toContain('E-Mail oder Passwort ist falsch.');
  });
});
