/**
 * Registrierung, Login und Abmelden über die Formulare der App.
 *
 * @remarks
 * Inhaltlich wie `auth.cy.ts` der Cypress-Projekte, angepasst an die
 * Cookie-Sitzung von Next.js: Das verschlüsselte Cookie `travel_planner_session`
 * ist ohne „Angemeldet bleiben“ ein Sitzungs-Cookie (endet mit dem Browser),
 * mit Haken bekommt es ein Ablaufdatum. Login und Registrierung prüft der
 * Browser zuerst über `required`, die Server Action danach mit Zod.
 * Jeder Test hat einen eigenen Benutzer mit eindeutiger E-Mail.
 */

/* Imports */
import type { Page } from '@playwright/test';

import { CATALOG } from './support/catalog';
import { createUserData, expect, registerInOtherContext, test } from './support/fixtures';

/* Functions */

/** Sitzungs-Cookie der App, falls vorhanden. */
async function sessionCookie(page: Page) {
  const cookies = await page.context().cookies();
  return cookies.find((cookie) => cookie.name === 'travel_planner_session');
}

test.describe('Registrierung und Login', () => {
  test.describe('Registrierung', () => {
    test.beforeEach(async ({ page }) => {
      await page.goto('/register');
    });

    test('legt ein Konto an und meldet direkt an', async ({ page, app, newUser }) => {
      await expect(app.heading()).toHaveText('Konto erstellen');
      await page.getByLabel('Vorname').fill(newUser.firstName);
      await page.getByLabel('Nachname').fill(newUser.lastName);
      await page.getByLabel('E-Mail').fill(newUser.email);
      await page.getByLabel('Passwort', { exact: true }).fill(newUser.password);
      await page.getByLabel(/Nutzungsbedingungen/).check();
      await page.getByRole('button', { name: 'Konto erstellen' }).click();

      await expect(page).toHaveURL(/\/destinations$/);
      await expect(app.accountMenu(newUser.firstName, newUser.lastName)).toBeVisible();
      expect((await sessionCookie(page))?.httpOnly).toBe(true);
    });

    test('prüft die Pflichtfelder vor dem Absenden', async ({ page }) => {
      await page.getByRole('button', { name: 'Konto erstellen' }).click();

      // `required`: Der Browser hält das Formular an, bevor die Server Action läuft
      const firstName = page.getByLabel('Vorname');
      expect(await firstName.evaluate((input: HTMLInputElement) => input.validity.valueMissing)).toBe(
        true,
      );
      await expect(page).toHaveURL(/\/register$/);
    });

    test('meldet eine bereits registrierte E-Mail-Adresse', async ({ page, browser, baseURL }) => {
      // Vorhandenes Konto in einem eigenen Browser-Kontext, damit diese Seite abgemeldet bleibt
      const existing = createUserData();
      await registerInOtherContext(browser, baseURL, existing);

      await page.getByLabel('Vorname').fill(existing.firstName);
      await page.getByLabel('Nachname').fill(existing.lastName);
      await page.getByLabel('E-Mail').fill(existing.email);
      await page.getByLabel('Passwort', { exact: true }).fill(existing.password);
      await page.getByLabel(/Nutzungsbedingungen/).check();
      await page.getByRole('button', { name: 'Konto erstellen' }).click();

      await expect(page.getByText('Für diese E-Mail-Adresse gibt es bereits ein Konto.')).toBeVisible();
      await expect(page).toHaveURL(/\/register$/);
    });
  });

  test.describe('Login', () => {
    test('meldet ohne „Angemeldet bleiben“ nur für die Browsersitzung an', async ({ page, app, user }) => {
      // `user` ist über das Formular registriert und angemeldet – für diesen Test abmelden
      await page.context().clearCookies();
      await page.goto('/login');

      await app.login(user.email, user.password);

      await expect(page).toHaveURL(/\/destinations$/);
      await expect(app.accountMenu(user.firstName, user.lastName)).toBeVisible();
      // Sitzungs-Cookie ohne Ablaufdatum (Playwright meldet `expires: -1`)
      expect((await sessionCookie(page))?.expires).toBe(-1);
    });

    test('bleibt mit „Angemeldet bleiben“ auch über die Sitzung hinaus angemeldet', async ({ page, app, user }) => {
      await page.context().clearCookies();
      await page.goto('/login');

      await page.getByLabel('E-Mail').fill(user.email);
      await page.getByLabel('Passwort', { exact: true }).fill(user.password);
      await page.getByLabel('Angemeldet bleiben').check();
      await page.getByRole('button', { name: 'Anmelden' }).click();

      await expect(app.accountMenu(user.firstName, user.lastName)).toBeVisible();
      expect((await sessionCookie(page))?.expires).toBeGreaterThan(Date.now() / 1000);

      await page.reload();
      await expect(app.accountMenu(user.firstName, user.lastName)).toBeVisible();
    });

    test('meldet ein falsches Passwort', async ({ page, app, user }) => {
      await page.context().clearCookies();
      await page.goto('/login');

      await app.login(user.email, 'falsches-passwort');

      await expect(page.getByText('E-Mail oder Passwort ist falsch.')).toBeVisible();
      await expect(page).toHaveURL(/\/login/);
    });

    test('führt nach dem Login zur geschützten Seite zurück', async ({ page, app, user }) => {
      await page.context().clearCookies();
      await page.goto('/wishlist');
      // verifySession kodiert das Ziel mit encodeURIComponent
      await expect(page).toHaveURL(/\/login\?redirect=%2Fwishlist$/);

      await app.login(user.email, user.password);

      await expect(page).toHaveURL(/\/wishlist$/);
      await expect(app.heading()).toHaveText('Meine Wishlist');
    });

    test('führt nach „Zur Wishlist“ im Katalog mit den Filtern dorthin zurück', async ({ page, app, user }) => {
      const { lissabon } = CATALOG;
      await page.context().clearCookies();
      await page.goto(`/destinations?search=${lissabon.title}`);
      await app.addToWishlistButton(lissabon.title).click();
      await expect(page).toHaveURL(/\/login\?redirect=/);

      await app.login(user.email, user.password);

      await expect(page).toHaveURL(new RegExp(`/destinations\\?search=${lissabon.title}$`));
      await expect(app.accountMenu(user.firstName, user.lastName)).toBeVisible();
    });
  });

  test.describe('Abmelden', () => {
    test('beendet die Sitzung über das Konto-Menü', async ({ page, app, user }) => {
      await page.goto('/wishlist');
      await expect(app.heading()).toHaveText('Meine Wishlist');

      await app.accountMenu(user.firstName, user.lastName).click();
      await page.getByRole('button', { name: 'Abmelden' }).click();

      await expect(page).toHaveURL(/\/destinations$/);
      await expect(app.accountMenu(user.firstName, user.lastName)).toBeHidden();
      expect(await sessionCookie(page)).toBeUndefined();

      // Geschützte Seiten sind danach wieder gesperrt
      await page.goto('/wishlist');
      await expect(page).toHaveURL(/\/login/);
    });
  });
});
