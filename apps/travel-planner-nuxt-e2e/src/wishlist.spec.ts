/**
 * Persönliche Wishlist: Reiseziele aus dem Katalog merken, ansehen und entfernen.
 *
 * @remarks
 * Inhaltlich wie `wishlist.cy.ts` der Cypress-Projekte. Jeder Test hat einen
 * eigenen, per API angemeldeten Benutzer (Fixture `user`); schon gemerkte Ziele
 * entstehen per API (`addToWishlist`), damit jeder Test nur seinen Schritt über
 * die Oberfläche prüft.
 */

/* Imports */
import { CATALOG } from './support/catalog';
import { addToWishlist, createUserData, expect, registerUser, test } from './support/fixtures';

const { lissabon, cheapest } = CATALOG;

test.describe('Wishlist-Ablauf', () => {
  test('zeigt eine leere Wishlist mit Weg in den Katalog', async ({ page, app, goto, user: _user }) => {
    await goto('/wishlist', { waitUntil: 'hydration' });

    await expect(app.heading()).toHaveText('Meine Wishlist');
    await expect(page.getByText('Deine Wishlist ist noch leer')).toBeVisible();
    // Im Inhalt, nicht der gleichnamige Link der Hauptnavigation
    await page.getByRole('main').getByRole('link', { name: 'Ziele entdecken' }).click();
    await expect(page).toHaveURL(/\/destinations$/);
  });

  test('merkt ein Reiseziel im Katalog und zeigt es in der Wishlist', async ({ page, app, goto, user: _user }) => {
    await goto('/destinations', { waitUntil: 'hydration' });
    await app.addToWishlistButton(lissabon.title).click();
    await expect(app.card(lissabon.title)).toContainText('In deiner Wishlist');

    // Gespeichert: auch nach dem Neuladen gemerkt (schon im HTML vom Server)
    await page.reload();
    await expect(app.card(lissabon.title)).toContainText('In deiner Wishlist');

    await app.mainNav().getByRole('link', { name: /Meine Wishlist/ }).click();
    await expect(page).toHaveURL(/\/wishlist$/);
    await expect(app.cards()).toHaveCount(1);
    await expect(app.card(lissabon.title)).toBeVisible();
  });

  test('merkt ein Reiseziel auf der Detailseite', async ({ page, app, goto, user: _user }) => {
    await goto(`/destinations/${cheapest.slug}`, { waitUntil: 'hydration' });
    await app.addToWishlistButton(cheapest.title).click();
    await expect(page.getByRole('button', { name: 'In deiner Wishlist' })).toBeDisabled();

    await goto('/wishlist', { waitUntil: 'hydration' });
    await expect(app.card(cheapest.title)).toBeVisible();
  });

  test('öffnet aus der Wishlist die Detailseite des Reiseziels', async ({ page, app, goto, user: _user }) => {
    await addToWishlist(page.request, lissabon.id);
    await goto('/wishlist', { waitUntil: 'hydration' });

    await app.card(lissabon.title).getByRole('link').click();

    await expect(page).toHaveURL(new RegExp(`/destinations/${lissabon.slug}$`));
    await expect(page.getByRole('button', { name: 'In deiner Wishlist' })).toBeVisible();
  });

  test('durchsucht die Wishlist', async ({ page, app, goto, user: _user }) => {
    await addToWishlist(page.request, lissabon.id);
    await addToWishlist(page.request, cheapest.id);
    await goto('/wishlist', { waitUntil: 'hydration' });
    await expect(app.cards()).toHaveCount(2);

    await app.searchField().fill(cheapest.title);

    await expect(app.cards()).toHaveCount(1);
    await expect(app.card(cheapest.title)).toBeVisible();
  });

  test('zeigt nach dem Leeren der Suche wieder alle Einträge', async ({ page, app, goto, user: _user }) => {
    await addToWishlist(page.request, lissabon.id);
    await addToWishlist(page.request, cheapest.id);
    await goto('/wishlist', { waitUntil: 'hydration' });

    await app.searchField().fill(lissabon.title);
    await expect(app.cards()).toHaveCount(1);

    await app.searchField().clear();
    await expect(app.cards()).toHaveCount(2);
  });

  test('zeigt einen Hinweis bei fehlenden Treffern', async ({ page, app, goto, user: _user }) => {
    await addToWishlist(page.request, lissabon.id);
    await goto('/wishlist', { waitUntil: 'hydration' });

    await app.searchField().fill('XYZ-98765');

    await expect(page.getByRole('heading', { name: 'Keine passenden Einträge' })).toBeVisible();
  });

  test('findet keine Einträge anderer Benutzer', async ({ page, goto, playwright, baseURL, user: _user }) => {
    // Ein anderer Benutzer merkt sich Lissabon (eigener Request-Kontext, damit die Seite angemeldet bleibt)
    const api = await playwright.request.newContext({ baseURL });
    await registerUser(api, createUserData('Max'));
    await addToWishlist(api, lissabon.id);
    await api.dispose();

    // Die Suche steht in der URL und läuft schon auf dem Server
    await addToWishlist(page.request, cheapest.id);
    await goto(`/wishlist?search=${lissabon.title}`, { waitUntil: 'hydration' });
    await expect(page.getByRole('heading', { name: 'Keine passenden Einträge' })).toBeVisible();

    const response = await page.request.get('/api/wishlist/search', { params: { search: lissabon.title } });
    expect(response.ok()).toBe(true);
    expect(await response.json()).toMatchObject({ items: [], total: 0 });
  });

  test('entfernt einen Eintrag erst nach der Rückfrage', async ({ page, app, goto, user: _user }) => {
    await addToWishlist(page.request, lissabon.id);
    await goto('/wishlist', { waitUntil: 'hydration' });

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
    await goto('/destinations', { waitUntil: 'hydration' });
    await expect(app.addToWishlistButton(lissabon.title)).toBeEnabled();
  });

  test('zeigt nach einem Benutzerwechsel nur die eigene Wishlist', async ({ page, app, goto, playwright, baseURL, user }) => {
    await addToWishlist(page.request, lissabon.id);
    await goto('/wishlist', { waitUntil: 'hydration' });
    await expect(app.card(lissabon.title)).toBeVisible();

    // Abmelden und im selben Tab als anderer Benutzer anmelden (ohne Neuladen)
    await app.accountMenu(user.firstName, user.lastName).click();
    await page.getByRole('button', { name: 'Abmelden' }).click();

    const other = createUserData('Max');
    const api = await playwright.request.newContext({ baseURL });
    await registerUser(api, other);
    await api.dispose();

    await page.getByRole('link', { name: 'Anmelden' }).click();
    await app.login(other.email, other.password);
    await expect(app.accountMenu(other.firstName, other.lastName)).toBeVisible();

    await app.mainNav().getByRole('link', { name: /Meine Wishlist/ }).click();
    await expect(page.getByText('Deine Wishlist ist noch leer')).toBeVisible();
    await app.mainNav().getByRole('link', { name: 'Ziele entdecken' }).click();
    await expect(app.addToWishlistButton(lissabon.title)).toBeEnabled();
  });
});
