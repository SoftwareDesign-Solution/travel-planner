/**
 * Pagination der Wishlist: Blättern, Seitengröße, Filter und ungültige Werte.
 *
 * @remarks
 * Alle Tests teilen sich einen Benutzer, der die 12 Reiseziele des Katalogs
 * gemerkt hat; die Anmeldung kommt über den gespeicherten Browserzustand. Die
 * Reihenfolge ergibt sich aus der Sortierung nach Titel (4 pro Seite).
 */

/* Imports */
import type { BrowserContext, Page } from '@playwright/test';

import { CATALOG } from './support/catalog';
import { addToWishlistViaUi, createUserData, expect, registerViaUi, test } from './support/fixtures';

/* Constants */
type StorageState = Awaited<ReturnType<BrowserContext['storageState']>>;

/** Anmeldung des Benutzers mit gefüllter Wishlist. */
let signedIn: StorageState;

/* Functions */

/** Merkt alle Reiseziele des Katalogs. */
async function addWholeCatalog(page: Page) {
  await page.goto('/destinations');
  const buttons = page.getByRole('button', { name: /zur Wishlist hinzufügen$/ });
  const added = page.getByRole('button', { name: 'In deiner Wishlist' });
  for (let count = 1; count <= CATALOG.total; count += 1) {
    await expect(async () => {
      // Klick vor der Hydration geht verloren: nur wiederholen, solange nichts dazukam
      if ((await added.count()) < count) await buttons.first().click({ timeout: 1_000 });
      await expect(added).toHaveCount(count, { timeout: 2_000 });
    }).toPass();
  }
}

test.describe('Pagination der Wishlist', () => {
  test.beforeAll(async ({ browser, baseURL }) => {
    test.setTimeout(90_000);
    const context = await browser.newContext({ baseURL, storageState: undefined });
    const page = await context.newPage();
    await registerViaUi(page, createUserData());
    await addWholeCatalog(page);
    signedIn = await context.storageState();
    await context.close();
  });

  test.beforeEach(async ({ context }) => {
    await context.addCookies(signedIn.cookies);
  });

  test('blättert vor und zurück und springt zur Ergebniszeile', async ({ page, app }) => {
    await page.goto('/wishlist');
    await expect(app.resultInfo()).toHaveText('Ziele 1–4 von 12');
    await expect(app.cards()).toHaveCount(4);

    await app.pagination().getByRole('link', { name: 'Nächste Seite' }).click();
    await expect(page).toHaveURL(/\/wishlist\?page=2#ergebnisse$/);
    await expect(app.resultInfo()).toHaveText('Ziele 5–8 von 12');
    await expect(app.resultInfo()).toBeFocused();
    await expect(app.resultInfo()).toBeInViewport();
    await expect(app.pagination().getByRole('link', { name: 'Seite 2' })).toHaveAttribute(
      'aria-current',
      'page',
    );

    await page.reload();
    await expect(app.resultInfo()).toHaveText('Ziele 5–8 von 12');

    await page.goBack();
    await expect(app.resultInfo()).toHaveText('Ziele 1–4 von 12');
  });

  test('zeigt jeden Eintrag genau einmal', async ({ page, app }) => {
    const titles: string[] = [];
    for (const [number, range] of [[1, '1–4'], [2, '5–8'], [3, '9–12']] as const) {
      await page.goto(`/wishlist?page=${number}`);
      await expect(app.resultInfo()).toHaveText(`Ziele ${range} von 12`);
      // Next.js streamt den Inhalt nach (loading.tsx); erst danach sind die Überschriften sichtbar
      const headings = app.cards().getByRole('heading');
      await expect(headings).toHaveCount(4);
      titles.push(...(await headings.allTextContents()));
    }

    expect(titles).toHaveLength(12);
    expect(new Set(titles).size).toBe(12);
  });

  test('deaktiviert die Steuerelemente am Anfang und am Ende', async ({ page, app }) => {
    await page.goto('/wishlist');
    for (const name of ['Erste Seite', 'Vorherige Seite']) {
      const control = app.pagination().getByRole('link', { name });
      await expect(control).toHaveAttribute('aria-disabled', 'true');
      await expect(control).not.toHaveAttribute('href');
    }

    await page.goto('/wishlist?page=3');
    for (const name of ['Nächste Seite', 'Letzte Seite']) {
      await expect(app.pagination().getByRole('link', { name })).not.toHaveAttribute('href');
    }
  });

  test('setzt beim Wechsel der Seitengröße die Seite zurück', async ({ page, app }) => {
    await page.goto('/wishlist?page=3&sort=price');
    await expect(async () => {
      await app.field('Pro Seite').selectOption('8');
      await expect(page).toHaveURL(/pageSize=8/, { timeout: 1_000 });
    }).toPass();

    await expect(app.resultInfo()).toHaveText('Ziele 1–8 von 12');
    await expect(page).toHaveURL(/sort=price/);

    await app.field('Pro Seite').selectOption('12');
    await expect(app.cards()).toHaveCount(12);
    await expect(app.pagination()).toHaveCount(0);
  });

  test('setzt beim Filtern die Seite zurück und behält die Seitengröße', async ({ page, app }) => {
    await page.goto('/wishlist?page=2&pageSize=8');
    await app.search('a');

    await expect(page).not.toHaveURL(/[?&]page=/);
    await expect(page).toHaveURL(/pageSize=8/);
    await expect(app.resultInfo()).toContainText('Ziele 1–');
  });

  test('behält die Filter beim Blättern', async ({ page, app }) => {
    await page.goto('/wishlist?tags=Städtereise');
    await app.pagination().getByRole('link', { name: 'Seite 2' }).click();

    await expect(app.resultInfo()).toHaveText('Ziele 5 von 5');
    await expect(app.cards()).toHaveCount(1);
    // Die Übersicht zählt weiter alle Einträge
    await expect(page.getByText('12 gespeichert')).toBeVisible();
  });

  test('korrigiert ungültige Werte', async ({ page, app }) => {
    await page.goto('/wishlist?page=9&pageSize=8');
    await expect(page).toHaveURL(/\/wishlist\?pageSize=8&page=2$/);
    await expect(app.resultInfo()).toHaveText('Ziele 9–12 von 12');

    await page.goto('/wishlist?page=abc');
    await expect(app.resultInfo()).toHaveText('Ziele 1–4 von 12');

    await page.goto('/wishlist?pageSize=7');
    await expect(app.resultInfo()).toHaveText('Ziele 1–4 von 12');
  });

  test('kürzt viele Seiten mit Auslassungen', async ({ page, app }) => {
    await page.goto('/wishlist?pageSize=1&page=6');

    await expect(app.pagination().locator('li')).toHaveText([
      '«', '‹', '1', '…', '5', '6', '7', '…', '12', '›', '»',
    ]);
  });

  test('zeigt auf schmalen Bildschirmen nur Zurück und Weiter', async ({ page, app }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto('/wishlist?page=2');

    await expect(app.pagination().getByText('Seite 2 von 3', { exact: true })).toBeVisible();
    await expect(app.pagination().getByRole('list')).toBeHidden();
    await app.pagination().getByRole('link', { name: 'Nächste Seite' }).click();
    await expect(app.resultInfo()).toHaveText('Ziele 9–12 von 12');
  });
});

test('geht nach dem Löschen des letzten Eintrags einer Seite auf die vorherige', async ({
  page,
  app,
  user: _user,
}) => {
  await addToWishlistViaUi(page, 'Bali');
  await addToWishlistViaUi(page, 'Lissabon');
  await page.goto('/wishlist?pageSize=1&page=2');
  await expect(app.resultInfo()).toHaveText('Ziele 2 von 2');

  await page.getByRole('button', { name: 'Lissabon löschen' }).click();
  await page.getByRole('button', { name: 'Entfernen' }).click();

  await expect(app.card('Bali')).toBeVisible();
  await expect(app.resultInfo()).toHaveText('Ziele 1 von 1');
});
