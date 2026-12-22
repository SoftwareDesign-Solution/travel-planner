/**
 * Persönliche Wishlist: Reiseziele aus dem Katalog merken, ansehen und entfernen.
 *
 * @remarks
 * Inhaltlich wie `wishlist.cy.ts` der Cypress-Projekte. Jeder Test hat einen
 * eigenen, über das Formular angemeldeten Benutzer (Fixture `user`). Schon
 * gemerkte Ziele entstehen über den Katalog (`addToWishlistViaUi`) – Next.js
 * hat dafür keine API-Route, nur die Server Action.
 */

/* Imports */
import { CATALOG } from './support/catalog';
import {
  addToWishlistViaUi,
  createUserData,
  expect,
  registerInOtherContext,
  test,
} from './support/fixtures';

const { lissabon, cheapest } = CATALOG;

test.describe('Wishlist-Ablauf', () => {
  test('zeigt eine leere Wishlist mit Weg in den Katalog', async ({ page, app, user: _user }) => {
    await page.goto('/wishlist');

    await expect(app.heading()).toHaveText('Meine Wishlist');
    await expect(page.getByText('Deine Wishlist ist noch leer')).toBeVisible();
    // Im Inhalt, nicht der gleichnamige Link der Hauptnavigation
    await page.getByRole('main').getByRole('link', { name: 'Ziele entdecken' }).click();
    await expect(page).toHaveURL(/\/destinations$/);
  });

  test('merkt ein Reiseziel im Katalog und zeigt es in der Wishlist', async ({ page, app, user: _user }) => {
    await page.goto('/destinations');
    await app.addToWishlistButton(lissabon.title).click();
    await expect(app.card(lissabon.title)).toContainText('In deiner Wishlist');

    // Gespeichert: auch nach dem Neuladen gemerkt (der Server rendert die Karte)
    await page.reload();
    await expect(app.card(lissabon.title)).toContainText('In deiner Wishlist');

    await app.mainNav().getByRole('link', { name: /Meine Wishlist/ }).click();
    await expect(page).toHaveURL(/\/wishlist$/);
    await expect(app.cards()).toHaveCount(1);
    await expect(app.card(lissabon.title)).toBeVisible();
  });

  test('merkt ein Reiseziel auf der Detailseite', async ({ page, app, user: _user }) => {
    await page.goto(`/destinations/${cheapest.slug}`);
    // Klick vor der Hydration geht verloren (siehe `AppPage.search`): wiederholen,
    // bis der Button umschaltet. Doppeltes Merken verhindert der Server.
    await expect(async () => {
      await app.addToWishlistButton(cheapest.title).click({ timeout: 1_000 });
      await expect(page.getByRole('button', { name: 'In deiner Wishlist' })).toBeDisabled({
        timeout: 2_000,
      });
    }).toPass();

    await page.goto('/wishlist');
    await expect(app.card(cheapest.title)).toBeVisible();
  });

  test('öffnet aus der Wishlist die Detailseite des Reiseziels', async ({ page, app, user: _user }) => {
    await addToWishlistViaUi(page, lissabon.title);
    await page.goto('/wishlist');

    await app.card(lissabon.title).getByRole('link').click();

    await expect(page).toHaveURL(new RegExp(`/destinations/${lissabon.slug}$`));
    await expect(page.getByRole('button', { name: 'In deiner Wishlist' })).toBeVisible();
  });

  test('durchsucht die Wishlist', async ({ page, app, user: _user }) => {
    await addToWishlistViaUi(page, lissabon.title);
    await addToWishlistViaUi(page, cheapest.title);
    await page.goto('/wishlist');
    await expect(app.cards()).toHaveCount(2);

    await app.search(cheapest.title);

    await expect(app.cards()).toHaveCount(1);
    await expect(app.card(cheapest.title)).toBeVisible();
  });

  test('entfernt einen Eintrag erst nach der Rückfrage', async ({ page, app, user: _user }) => {
    await addToWishlistViaUi(page, lissabon.title);
    await page.goto('/wishlist');

    // Abbrechen lässt den Eintrag stehen; der Fokus liegt zuerst auf „Abbrechen“
    await page.getByRole('button', { name: `${lissabon.title} löschen` }).click();
    const confirm = page.getByRole('group', { name: `${lissabon.title} entfernen?` });
    await expect(confirm.getByRole('button', { name: 'Abbrechen' })).toBeFocused();
    await confirm.getByRole('button', { name: 'Abbrechen' }).click();
    await expect(app.card(lissabon.title)).toBeVisible();

    await page.getByRole('button', { name: `${lissabon.title} löschen` }).click();
    await confirm.getByRole('button', { name: 'Entfernen' }).click();
    await expect(page.getByText('Deine Wishlist ist noch leer')).toBeVisible();

    await page.reload();
    await expect(page.getByText('Deine Wishlist ist noch leer')).toBeVisible();

    // Im Katalog ist das Ziel wieder frei
    await page.goto('/destinations');
    await expect(app.addToWishlistButton(lissabon.title)).toBeEnabled();
  });

  test('zeigt nach einem Benutzerwechsel nur die eigene Wishlist', async ({ page, app, browser, baseURL, user }) => {
    await addToWishlistViaUi(page, lissabon.title);
    await page.goto('/wishlist');
    await expect(app.card(lissabon.title)).toBeVisible();

    // Abmelden und im selben Tab als anderer Benutzer anmelden (ohne Neuladen)
    await app.accountMenu(user.firstName, user.lastName).click();
    await page.getByRole('button', { name: 'Abmelden' }).click();

    const other = createUserData('Max');
    await registerInOtherContext(browser, baseURL!, other);

    await page.getByRole('link', { name: 'Anmelden' }).click();
    await app.login(other.email, other.password);
    await expect(app.accountMenu(other.firstName, other.lastName)).toBeVisible();

    await app.mainNav().getByRole('link', { name: /Meine Wishlist/ }).click();
    await expect(page.getByText('Deine Wishlist ist noch leer')).toBeVisible();
    await app.mainNav().getByRole('link', { name: 'Ziele entdecken' }).click();
    await expect(app.addToWishlistButton(lissabon.title)).toBeEnabled();
  });
});
