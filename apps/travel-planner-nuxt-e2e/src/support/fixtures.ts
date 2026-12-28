/**
 * Fixtures der E2E-Tests – Nuxt-Testserver, Testbenutzer und Seitenhelfer.
 *
 * @remarks
 * Baut auf `test` aus `@nuxt/test-utils/playwright` auf (Nuxt-Server, `baseURL`,
 * `goto` mit Warten auf die Hydration) und ergänzt:
 * - `newUser`: eindeutige Daten für einen neuen Benutzer (nicht angelegt).
 * - `user`: ein registrierter und angemeldeter Benutzer. Registriert wird per
 *   API über `page.request` – das teilt die Cookies mit dem Browser, die Seite
 *   ist danach also angemeldet (Cypress: `cy.createUser` und `cy.login`).
 * - `app`: Seitenhelfer (Page Object) für Header, Karten und Felder.
 * - `panel`: Seitenhelfer für „KI-Vorschläge“.
 *
 * Gegenstück zu den Cypress-Kommandos der anderen E2E-Projekte.
 */

/* Imports */
import type { APIRequestContext, TestType } from '@playwright/test';

import { expect, test as nuxtTest } from '@nuxt/test-utils/playwright';

import { AppPage } from './app-page';
import { SuggestionsPanel } from './suggestions-panel';

/* Interfaces / Types */

/** Daten eines Testbenutzers. */
export interface TestUser {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

/** Zusätzliche Fixtures. */
interface Fixtures {
  newUser: TestUser;
  user: TestUser;
  app: AppPage;
  panel: SuggestionsPanel;
}

/** Typ von `test`: Fixtures von Nuxt, ergänzt um die eigenen. */
type FixtureTest =
  typeof nuxtTest extends TestType<infer TestArgs, infer WorkerArgs>
    ? TestType<TestArgs & Fixtures, WorkerArgs>
    : never;

/* Constants */

let userCounter = 0;

/* Functions */

/** Eindeutige Benutzerdaten (E-Mail mit Zeitstempel und Zähler). */
export function createUserData(firstName = 'Erika', lastName = 'Mustermann'): TestUser {
  userCounter += 1;
  return {
    firstName,
    lastName,
    email: `e2e-${Date.now()}-${userCounter}@example.com`,
    password: 'Fernweh-2026',
  };
}

/** Registriert einen Benutzer per API; der Request-Kontext ist danach angemeldet. */
export async function registerUser(request: APIRequestContext, user: TestUser) {
  const response = await request.post('/api/auth/register', {
    data: { ...user, acceptTerms: true },
  });
  expect(response.ok(), `Registrierung von ${user.email}`).toBe(true);
}

/** Merkt ein Reiseziel per API (Vorbedingung für Wishlist-Tests). */
export async function addToWishlist(request: APIRequestContext, destinationId: number) {
  const response = await request.post('/api/wishlist', { data: { destinationId } });
  expect(response.ok(), `Reiseziel ${destinationId} merken`).toBe(true);
}

/* Fixtures */
export const test: FixtureTest = nuxtTest.extend<Fixtures>({
  // Playwright verlangt hier ein Objekt-Muster, auch wenn die Fixture keine anderen braucht
  // eslint-disable-next-line no-empty-pattern
  newUser: async ({}, use) => {
    await use(createUserData());
  },
  user: async ({ page, newUser }, use) => {
    await registerUser(page.request, newUser);
    await use(newUser);
  },
  app: async ({ page }, use) => {
    await use(new AppPage(page));
  },
  panel: async ({ page }, use) => {
    const panel = new SuggestionsPanel(page);
    await panel.setup();
    await use(panel);
  },
});

export { expect };
