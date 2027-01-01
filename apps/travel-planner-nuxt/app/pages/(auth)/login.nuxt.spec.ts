/**
 * Seitentest für die Login-Seite (Validierung vor dem Absenden).
 *
 * @remarks
 * Die nachgebauten Endpunkte (`registerEndpoint`) bleiben registriert, bis man
 * sie abmeldet – sonst antwortet im zweiten Test noch der Endpunkt aus dem
 * ersten. Deshalb meldet `afterEach` sie wieder ab.
 *
 * @workshop nuxt
 * @exercise nuxt/25.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

/* Imports */
import { mountSuspended, registerEndpoint } from '@nuxt/test-utils/runtime';
import { flushPromises } from '@vue/test-utils';

import LoginPage from './login.vue';

/* Constants */

/** Abmelde-Funktionen der im Test registrierten Endpunkte. */
const unregister: Array<() => void> = [];

describe('Login-Seite', () => {
  afterEach(() => {
    unregister.splice(0).forEach((remove) => remove());
  });

  it('prüft die Eingaben, bevor sie den Server fragt', async () => {
    const login = vi.fn(() => ({}));
    unregister.push(registerEndpoint('/api/auth/login', { method: 'POST', handler: login }));
    const wrapper = await mountSuspended(LoginPage);

    await wrapper.get('form').trigger('submit');
    await flushPromises();

    expect(wrapper.text()).toContain('Bitte gib dein Passwort ein.');
    expect(login).not.toHaveBeenCalled();
  });

  it('zeigt die Meldung des Servers bei falschen Zugangsdaten', async () => {
    // Vorher: `createError` – im Test ist das die Nuxt-Variante (NuxtError), nicht die von
    // h3; der nachgebaute Server machte daraus einen Fehler ohne unsere Meldung
    // registerEndpoint('/api/auth/login', {
    //   method: 'POST',
    //   handler: () => {
    //     throw createError({ statusCode: 401, message: 'E-Mail oder Passwort ist falsch.' });
    //   },
    // });
    // Antwort wie die echte Route: Status 401, Meldung im JSON-Body (`data.message`)
    unregister.push(
      registerEndpoint('/api/auth/login', {
        method: 'POST',
        handler: () =>
          Response.json(
            { statusCode: 401, message: 'E-Mail oder Passwort ist falsch.' },
            { status: 401 },
          ),
      }),
    );
    const wrapper = await mountSuspended(LoginPage);

    await wrapper.get('input[type="email"]').setValue('ada@example.com');
    await wrapper.get('input[type="password"]').setValue('falsch');
    await wrapper.get('form').trigger('submit');
    await flushPromises();

    expect(wrapper.text()).toContain('E-Mail oder Passwort ist falsch.');
  });
});
