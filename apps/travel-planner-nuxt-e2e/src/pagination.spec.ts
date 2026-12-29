/**
 * Pagination der Wishlist: Blättern, Seitengröße, Filter und ungültige Werte.
 *
 * @remarks
 * Jeder Test hat einen eigenen Benutzer, der die 12 Reiseziele des Katalogs per
 * API merkt. Die Reihenfolge ergibt sich aus der Sortierung nach Titel (4 pro
 * Seite). Inhaltlich wie `pagination.spec.ts` von travel-planner-next.
 */

/* Imports */
import { CATALOG } from './support/catalog';
import { addToWishlist, expect, test } from './support/fixtures';

test.describe('Pagination der Wishlist', () => {
  test.beforeEach(async ({ page, user: _user }) => {
    for (let id = 1; id <= CATALOG.total; id += 1) await addToWishlist(page.request, id);
  });

  test('blättert vor und zurück und springt zur Ergebniszeile', async ({ page, app, goto }) => {
    await goto('/wishlist', { waitUntil: 'hydration' });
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

  test('zeigt jeden Eintrag genau einmal', async ({ app, goto }) => {
    const titles: string[] = [];
    for (const [number, range] of [[1, '1–4'], [2, '5–8'], [3, '9–12']] as const) {
      await goto(`/wishlist?page=${number}`, { waitUntil: 'hydration' });
      await expect(app.resultInfo()).toHaveText(`Ziele ${range} von 12`);
      titles.push(...(await app.cards().getByRole('heading').allTextContents()));
    }

    expect(titles).toHaveLength(12);
    expect(new Set(titles).size).toBe(12);
  });

  test('deaktiviert die Steuerelemente am Anfang und am Ende', async ({ app, goto }) => {
    await goto('/wishlist', { waitUntil: 'hydration' });
    for (const name of ['Erste Seite', 'Vorherige Seite']) {
      const control = app.pagination().getByRole('link', { name });
      await expect(control).toHaveAttribute('aria-disabled', 'true');
      await expect(control).not.toHaveAttribute('href');
    }

    await goto('/wishlist?page=3', { waitUntil: 'hydration' });
    for (const name of ['Nächste Seite', 'Letzte Seite']) {
      await expect(app.pagination().getByRole('link', { name })).not.toHaveAttribute('href');
    }
  });

  test('setzt beim Wechsel der Seitengröße die Seite zurück', async ({ page, app, goto }) => {
    await goto('/wishlist?page=3&sort=price', { waitUntil: 'hydration' });
    await app.field('Pro Seite').selectOption('8');

    await expect(app.resultInfo()).toHaveText('Ziele 1–8 von 12');
    await expect(page).toHaveURL(/sort=price/);

    await app.field('Pro Seite').selectOption('12');
    await expect(app.cards()).toHaveCount(12);
    await expect(app.pagination()).toHaveCount(0);
  });

  test('setzt beim Filtern die Seite zurück und behält die Seitengröße', async ({ page, app, goto }) => {
    await goto('/wishlist?page=2&pageSize=8', { waitUntil: 'hydration' });
    await app.searchField().fill('a');

    await expect(page).toHaveURL(/[?&]search=a/);
    await expect(page).not.toHaveURL(/[?&]page=/);
    await expect(page).toHaveURL(/pageSize=8/);
    await expect(app.resultInfo()).toContainText('Ziele 1–');
  });

  test('behält die Filter beim Blättern', async ({ page, app, goto }) => {
    await goto('/wishlist?tags=Städtereise', { waitUntil: 'hydration' });
    await app.pagination().getByRole('link', { name: 'Seite 2' }).click();

    await expect(app.resultInfo()).toHaveText('Ziele 5 von 5');
    await expect(app.cards()).toHaveCount(1);
    // Die Übersicht zählt weiter alle Einträge
    await expect(page.getByText('12 gespeichert')).toBeVisible();
  });

  test('korrigiert ungültige Werte', async ({ page, app, goto }) => {
    // Echte HTTP-Weiterleitung beim ersten Aufruf
    const response = await page.request.get('/wishlist?page=9', { maxRedirects: 0 });
    expect(response.status()).toBe(302);

    await goto('/wishlist?page=9&pageSize=8', { waitUntil: 'hydration' });
    await expect(page).toHaveURL(/\/wishlist\?page=2&pageSize=8$/);
    await expect(app.resultInfo()).toHaveText('Ziele 9–12 von 12');

    await goto('/wishlist?page=abc', { waitUntil: 'hydration' });
    await expect(app.resultInfo()).toHaveText('Ziele 1–4 von 12');

    await goto('/wishlist?pageSize=7', { waitUntil: 'hydration' });
    await expect(app.resultInfo()).toHaveText('Ziele 1–4 von 12');
  });

  test('kürzt viele Seiten mit Auslassungen', async ({ app, goto }) => {
    await goto('/wishlist?pageSize=1&page=6', { waitUntil: 'hydration' });

    await expect(app.pagination()).toHaveText(/«\s*‹\s*1\s*…\s*5\s*6\s*7\s*…\s*12\s*›\s*»/);
  });

  test('zeigt auf schmalen Bildschirmen nur Zurück und Weiter', async ({ page, app, goto }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await goto('/wishlist?page=2', { waitUntil: 'hydration' });

    await expect(app.pagination()).toHaveText(/‹ Zurück\s*Seite 2 von 3\s*Weiter ›/);
    await app.pagination().getByRole('link', { name: 'Nächste Seite' }).click();
    await expect(app.resultInfo()).toHaveText('Ziele 9–12 von 12');
  });

  test('blättert ohne JavaScript über normale Links', async ({ browser, page, app, goto }) => {
    await goto('/wishlist', { waitUntil: 'hydration' });
    const context = await browser.newContext({
      javaScriptEnabled: false,
      storageState: await page.context().storageState(),
    });
    const plainPage = await context.newPage();
    await plainPage.goto(page.url());
    await plainPage.getByRole('link', { name: 'Seite 3' }).click();

    await expect(plainPage.locator('#ergebnisse')).toHaveText('Ziele 9–12 von 12');
    await context.close();
    await expect(app.cards()).toHaveCount(4);
  });
});

test('geht nach dem Löschen des letzten Eintrags einer Seite auf die vorherige', async ({
  page,
  app,
  goto,
  user: _user,
}) => {
  await addToWishlist(page.request, CATALOG.lissabon.id);
  await addToWishlist(page.request, CATALOG.mostExpensive.id);
  await goto('/wishlist?pageSize=1&page=2', { waitUntil: 'hydration' });
  await expect(app.resultInfo()).toHaveText('Ziele 2 von 2');

  await page.getByRole('button', { name: 'Patagonien löschen' }).click();
  await page.getByRole('button', { name: 'Entfernen' }).click();

  await expect(app.card('Lissabon')).toBeVisible();
  await expect(app.resultInfo()).toHaveText('Ziele 1 von 1');
});
