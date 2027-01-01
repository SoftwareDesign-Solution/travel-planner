/** Fixtures der E2E-Tests – Testbenutzer und Seitenhelfer. */

/* Imports */
import type { APIRequestContext, TestType } from '@playwright/test';

import { expect, test as nuxtTest } from '@nuxt/test-utils/playwright';

import { AppPage } from './app-page';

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
});

export { expect };
