/**
 * Registrierung, Login und Abmelden über die Formulare der App.
 *
 * @remarks
 * Inhaltlich wie `auth.cy.ts` der Cypress-Projekte, angepasst an nuxt-auth-utils:
 * Die Sitzung steckt in einem verschlüsselten Cookie (`nuxt-auth-session`)
 * statt im local- bzw. sessionStorage, und „Angemeldet bleiben“ gibt es nicht.
 * Jeder Test hat einen eigenen Benutzer mit eindeutiger E-Mail.
 */

/* Imports */
import type { Page } from '@playwright/test';

import { CATALOG } from './support/catalog';
import { createUserData, expect, registerUser, test } from './support/fixtures';

/* Functions */

/** Sitzungs-Cookie von nuxt-auth-utils, falls vorhanden. */
async function sessionCookie(page: Page) {
  const cookies = await page.context().cookies();
  return cookies.find((cookie) => cookie.name === 'nuxt-auth-session');
}

test.describe('Registrierung und Login', () => {
  test.describe('Registrierung', () => {
    test.beforeEach(async ({ goto }) => {
      await goto('/register', { waitUntil: 'hydration' });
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

      await expect(page.getByText('Bitte akzeptiere die Nutzungsbedingungen.')).toBeVisible();
      await expect(page.getByText('Bitte gib deinen Vornamen ein.')).toBeVisible();
      await expect(page).toHaveURL(/\/register$/);
    });

    test('meldet eine bereits registrierte E-Mail-Adresse', async ({ page, playwright, baseURL }) => {
      // Vorhandenes Konto über einen eigenen Request-Kontext, damit diese Seite abgemeldet bleibt
      const existing = createUserData();
      const api = await playwright.request.newContext({ baseURL });
      await registerUser(api, existing);
      await api.dispose();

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
    test('meldet an und bleibt nach dem Neuladen angemeldet', async ({ page, app, goto, user }) => {
      // `user` ist per API registriert und angemeldet – für diesen Test wieder abmelden
      await page.context().clearCookies();
      await goto('/login', { waitUntil: 'hydration' });

      await app.login(user.email, user.password);

      await expect(page).toHaveURL(/\/destinations$/);
      await expect(app.accountMenu(user.firstName, user.lastName)).toBeVisible();

      await page.reload();
      await expect(app.accountMenu(user.firstName, user.lastName)).toBeVisible();
    });

    test('meldet ein falsches Passwort', async ({ page, app, goto, user }) => {
      await page.context().clearCookies();
      await goto('/login', { waitUntil: 'hydration' });

      await app.login(user.email, 'falsches-passwort');

      await expect(page.getByText('E-Mail oder Passwort ist falsch.')).toBeVisible();
      await expect(page).toHaveURL(/\/login$/);
    });

    test('führt nach dem Login zur geschützten Seite zurück', async ({ page, app, goto, user }) => {
      await page.context().clearCookies();
      await goto('/wishlist', { waitUntil: 'hydration' });
      // Vue Router kodiert „/“ in Suchparametern nicht
      await expect(page).toHaveURL(/\/login\?redirect=\/wishlist$/);

      await app.login(user.email, user.password);

      await expect(page).toHaveURL(/\/wishlist$/);
      await expect(app.heading()).toHaveText('Meine Wishlist');
    });

    test('führt nach „Zur Wishlist“ auf der Detailseite dorthin zurück', async ({ page, app, goto, user }) => {
      const { lissabon } = CATALOG;
      await page.context().clearCookies();
      await goto(`/destinations/${lissabon.slug}`, { waitUntil: 'hydration' });
      await app.addToWishlistButton(lissabon.title).click();
      await expect(page).toHaveURL(/\/login\?redirect=/);

      await app.login(user.email, user.password);

      await expect(page).toHaveURL(new RegExp(`/destinations/${lissabon.slug}$`));
      await expect(app.accountMenu(user.firstName, user.lastName)).toBeVisible();
    });
  });

  test.describe('Abmelden', () => {
    test('beendet die Sitzung über das Konto-Menü', async ({ page, app, goto, user }) => {
      await goto('/wishlist', { waitUntil: 'hydration' });
      await expect(app.heading()).toHaveText('Meine Wishlist');

      await app.accountMenu(user.firstName, user.lastName).click();
      await page.getByRole('button', { name: 'Abmelden' }).click();

      await expect(page).toHaveURL(/\/destinations$/);
      await expect(app.accountMenu(user.firstName, user.lastName)).toBeHidden();
      expect(await sessionCookie(page)).toBeUndefined();

      // Geschützte Seiten sind danach wieder gesperrt
      await goto('/wishlist', { waitUntil: 'hydration' });
      await expect(page).toHaveURL(/\/login/);
    });
  });
});
