/**
 * Öffentliche Destination-Ansicht: Katalog, Suche, Filter, Sortierung und
 * Detailseite – alles ohne Anmeldung.
 *
 * @remarks
 * Inhaltlich wie `destinations.cy.ts` der Cypress-Projekte. `goto` wartet bis
 * zur Hydration, erst dann reagieren Buttons und Felder.
 */

/* Imports */
import { CATALOG } from './support/catalog';
import { expect, test } from './support/fixtures';

const { total, lissabon, cheapest, mostExpensive, bySeason, byTag } = CATALOG;

test.describe('Öffentliche Destination-Ansicht', () => {
  test.describe('Katalog', () => {
    test.beforeEach(async ({ goto }) => {
      await goto('/', { waitUntil: 'hydration' });
    });

    test('leitet die Startseite auf den Katalog und zeigt alle Reiseziele', async ({ page, app }) => {
      await expect(page).toHaveURL(/\/destinations$/);
      await expect(app.heading()).toHaveText('Ziele entdecken');
      await expect(app.cards()).toHaveCount(total);
      await expect(app.card(lissabon.title)).toContainText(lissabon.country);
      await expect(app.card(lissabon.title)).toContainText(`ab ${lissabon.price}`);
    });

    test('findet Reiseziele über die Suche', async ({ app }) => {
      await app.searchField().fill(lissabon.title);

      await expect(app.cards()).toHaveCount(1);
      await expect(app.card(lissabon.title)).toBeVisible();
    });

    test('filtert nach Saison und schreibt den Filter in die Adresse', async ({ page, app }) => {
      await app.field('Saison').selectOption('Sommer');

      await expect(app.cards()).toHaveCount(bySeason.Sommer);
      for (const card of await app.cards().all()) await expect(card).toContainText('Sommer');
      await expect(page).toHaveURL(/season=Sommer/);
    });

    test('filtert nach Tag und setzt die Filter zurück', async ({ page, app }) => {
      await page
        .getByRole('list', { name: 'Nach Tags filtern' })
        .getByRole('button', { name: 'Städtereise' })
        .click();
      await expect(app.cards()).toHaveCount(byTag['Städtereise']);

      await page.getByRole('button', { name: 'Filter zurücksetzen' }).first().click();
      await expect(app.cards()).toHaveCount(total);
    });

    test('sortiert nach Preis in beide Richtungen', async ({ page, app }) => {
      await app.field('Sortierung').selectOption('price');
      await expect(app.cards().first()).toContainText(cheapest.title);

      await page.getByRole('button', { name: /^Sortierrichtung/ }).click();
      await expect(app.cards().first()).toContainText(mostExpensive.title);
    });

    test('behält den Filter nach dem Neuladen (Adresse)', async ({ page, app, goto }) => {
      await app.searchField().fill(lissabon.title);
      await expect(page).toHaveURL(/search=Lissabon/);

      await goto(page.url(), { waitUntil: 'hydration' });
      await expect(app.cards()).toHaveCount(1);
    });

    test('zeigt ohne Treffer einen Hinweis und setzt die Suche zurück', async ({ page, app }) => {
      await app.searchField().fill('Atlantis');

      await expect(app.cards()).toHaveCount(0);
      await expect(page.getByText('Keine passenden Reiseziele')).toBeVisible();

      await page.getByRole('button', { name: 'Filter zurücksetzen' }).first().click();
      await expect(app.cards()).toHaveCount(total);
      await expect(app.searchField()).toHaveValue('');
    });
  });

  test.describe('Detailseite', () => {
    test('öffnet ein Reiseziel aus dem Katalog und kehrt zurück', async ({ page, app, goto }) => {
      await goto('/destinations', { waitUntil: 'hydration' });
      await app.card(lissabon.title).getByRole('link').click();

      await expect(page).toHaveURL(new RegExp(`/destinations/${lissabon.slug}$`));
      await expect(app.heading()).toHaveText(`${lissabon.title}, ${lissabon.country}`);
      await expect(page.getByRole('heading', { name: 'Beste Reisezeit' })).toBeVisible();
      await expect(page.getByRole('heading', { name: 'Höhepunkte' })).toBeVisible();
      await expect(page).toHaveTitle(`${lissabon.title}, ${lissabon.country} · Travel Planner`);

      await page.getByRole('link', { name: '← Alle Reiseziele' }).click();
      await expect(page).toHaveURL(/\/destinations$/);
    });

    test('wechselt über „Ähnliche Ziele“ zu einem anderen Reiseziel', async ({ page, app, goto }) => {
      await goto(`/destinations/${lissabon.slug}`, { waitUntil: 'hydration' });
      const similar = page.getByRole('heading', { name: 'Ähnliche Ziele' }).locator('+ div');
      await similar.getByRole('link').first().click();

      await expect(page).not.toHaveURL(new RegExp(`/destinations/${lissabon.slug}$`));
      await expect(app.heading()).not.toContainText(lissabon.title);
    });

    test('meldet ein unbekanntes Reiseziel mit Status 404', async ({ page, goto }) => {
      const response = await goto('/destinations/atlantis-xx', { waitUntil: 'hydration' });

      expect(response?.status()).toBe(404);
      await expect(page.getByText('Reiseziel nicht gefunden')).toBeVisible();
    });

    test('zeigt für unbekannte Adressen die Fehlerseite mit Header', async ({ page, app, goto }) => {
      await goto('/gibt-es-nicht', { waitUntil: 'hydration' });

      await expect(page.getByText('Seite nicht gefunden')).toBeVisible();
      await expect(app.mainNav()).toBeVisible();
    });
  });

  test.describe('Gäste', () => {
    test('schickt „Zur Wishlist“ aus dem Katalog zum Login', async ({ page, app, goto }) => {
      await goto('/destinations', { waitUntil: 'hydration' });
      await app.addToWishlistButton(lissabon.title).click();

      await expect(page).toHaveURL(/\/login\?redirect=/);
    });

    test('leitet die Wishlist-Seite zum Login um', async ({ page, goto }) => {
      await goto('/wishlist', { waitUntil: 'hydration' });

      // Vue Router kodiert „/“ in Suchparametern nicht
      await expect(page).toHaveURL(/\/login\?redirect=\/wishlist$/);
    });
  });
});
