/**
 * Fixtures der E2E-Tests – Testbenutzer und Seitenhelfer.
 *
 * @remarks
 * Erweitert `test` von Playwright um:
 * - `newUser`: eindeutige Daten für einen neuen Benutzer (nicht angelegt).
 * - `user`: ein registrierter und angemeldeter Benutzer. Next.js hat keine
 *   API-Routen – Registrierung und Login sind Server Actions. Der Benutzer
 *   entsteht deshalb über das Formular `/register` (Cypress: `cy.createUser`
 *   und `cy.login`; Nuxt-E2E: Registrierung per API).
 * - `app`: Seitenhelfer (Page Object) für Header, Karten und Felder.
 * - `panel`: Seitenhelfer für „KI-Vorschläge“; sperrt Anfragen an echte Sprachmodelle.
 */

/* Imports */
import { test as base, type Browser, expect, type Page } from '@playwright/test';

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

/** Registriert einen Benutzer über das Formular; die Seite ist danach angemeldet. */
export async function registerViaUi(page: Page, user: TestUser) {
  await page.goto('/register');
  await page.getByLabel('Vorname').fill(user.firstName);
  await page.getByLabel('Nachname').fill(user.lastName);
  await page.getByLabel('E-Mail').fill(user.email);
  await page.getByLabel('Passwort', { exact: true }).fill(user.password);
  await page.getByLabel(/Nutzungsbedingungen/).check();
  await page.getByRole('button', { name: 'Konto erstellen' }).click();
  await expect(page).toHaveURL(/\/destinations$/);
}

/** Legt einen Benutzer in einem eigenen Browser-Kontext an, damit die Testseite abgemeldet bleibt. */
export async function registerInOtherContext(
  browser: Browser,
  baseURL: string | undefined,
  user: TestUser,
) {
  const context = await browser.newContext({ baseURL });
  await registerViaUi(await context.newPage(), user);
  await context.close();
}

/** Merkt ein Reiseziel über den Katalog (Vorbedingung für Wishlist-Tests). */
export async function addToWishlistViaUi(page: Page, title: string) {
  await page.goto(`/destinations?search=${encodeURIComponent(title)}`);
  await page.getByRole('button', { name: `${title} zur Wishlist hinzufügen` }).click();
  await expect(page.getByRole('button', { name: 'In deiner Wishlist' })).toBeVisible();
}

/* Fixtures */
export const test = base.extend<Fixtures>({
  // Playwright verlangt hier ein Objekt-Muster, auch wenn die Fixture keine anderen braucht
  // eslint-disable-next-line no-empty-pattern
  newUser: async ({}, use) => {
    await use(createUserData());
  },
  user: async ({ page, newUser }, use) => {
    await registerViaUi(page, newUser);
    await use(newUser);
  },
  app: async ({ page }, use) => {
    await use(new AppPage(page));
  },
  panel: async ({ page }, use) => {
    const panel = new SuggestionsPanel(page);
    await panel.setup();
    await use(panel);
    expect(panel.blockedRequests, 'Anfragen an ein echtes Sprachmodell').toEqual([]);
  },
});

export { expect };
