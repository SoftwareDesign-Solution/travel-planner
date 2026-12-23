/**
 * Reiseplanung: Reisen zu Wishlist-Zielen anlegen, prüfen, bearbeiten und löschen.
 *
 * @remarks
 * Inhaltlich wie `trips.cy.ts` der React-App. Jeder Test hat einen eigenen,
 * per API angemeldeten Benutzer (Fixture `user`); das Ziel kommt per API in
 * die Wishlist (`addToWishlist`). Eine laufende Reise lässt sich weder über die
 * Oberfläche noch über `POST /api/trips` anlegen (Startdatum in der
 * Vergangenheit), dafür schreibt `insertTrip` direkt in die Datenbank.
 * `goto(…, { waitUntil: 'hydration' })` wartet, bis die Seite bedienbar ist.
 * Daten liegen relativ zum heutigen Tag.
 */

/* Imports */
import type { Page } from '@playwright/test';

import { CATALOG } from './support/catalog';
import { addToWishlist, expect, test } from './support/fixtures';
import { insertTrip } from './support/test-trips';

/* Constants */
const { lissabon } = CATALOG;

/* Functions */

/** Datum in `days` Tagen als `JJJJ-MM-TT` (lokaler Kalendertag). */
function inDays(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

/** Karte einer Reise bzw. eines Wishlist-Eintrags anhand des Titels. */
function card(page: Page, title: string) {
  return page.locator('article').filter({ hasText: title });
}

/** Legt für den Testbenutzer eine Reise zu Lissabon direkt in der Datenbank an. */
function insertLisbonTrip(email: string, startDays: number, endDays: number) {
  return insertTrip(process.env['NUXT_DATABASE_URL']!, {
    email,
    title: lissabon.title,
    startDate: inDays(startDays),
    endDate: inDays(endDays),
  });
}

test.describe('Reiseplanung', () => {
  test('leitet ohne Anmeldung von /trips zum Login um', async ({ page, goto }) => {
    await goto('/trips', { waitUntil: 'hydration' });

    await expect(page).toHaveURL(/\/login\?redirect=\/trips$/);
  });

  test('zeigt ohne Reisen den Leerzustand mit Weg zur Wishlist', async ({
    page,
    app,
    goto,
    user: _user,
  }) => {
    await goto('/destinations', { waitUntil: 'hydration' });
    await app.mainNav().getByRole('link', { name: 'Meine Reisen' }).click();

    await expect(app.heading()).toContainText('Meine Reisen');
    await expect(page.getByText('Noch keine Reise geplant')).toBeVisible();
    await page.getByRole('main').getByRole('link', { name: 'Zur Wishlist' }).click();
    await expect(page).toHaveURL(/\/wishlist$/);
  });

  test('plant eine Reise aus der Wishlist und prüft die Daten vorher', async ({
    page,
    goto,
    user: _user,
  }) => {
    await addToWishlist(page.request, lissabon.id);
    await goto('/wishlist', { waitUntil: 'hydration' });
    await page.getByRole('button', { name: `Reise planen: ${lissabon.title}` }).click();
    const dialog = page.getByRole('dialog', { name: 'Reise planen' });

    // Start in der Vergangenheit, Ende vor dem Start
    await dialog.getByLabel('Startdatum').fill(inDays(-3));
    await dialog.getByLabel('Enddatum').fill(inDays(-5));
    await dialog.getByRole('button', { name: 'Reise speichern' }).click();
    await expect(dialog.getByText('Das Startdatum liegt in der Vergangenheit.')).toBeVisible();
    await expect(dialog.getByText('Das Enddatum muss nach dem Startdatum liegen.')).toBeVisible();

    await dialog.getByLabel('Startdatum').fill(inDays(30));
    await dialog.getByLabel('Enddatum').fill(inDays(35));
    await expect(dialog.getByText('5 Nächte · passt zur empfohlenen Dauer')).toBeVisible();
    await dialog.getByLabel('Notizen').fill('Tram 28 früh fahren');
    await dialog.getByRole('button', { name: 'Reise speichern' }).click();

    await expect(dialog).toBeHidden();
    const wishlistCard = card(page, lissabon.title);
    await expect(wishlistCard.getByText(/Geplant:/)).toBeVisible();
    await wishlistCard.getByRole('link', { name: 'Zur Reise' }).click();

    await expect(page).toHaveURL(/\/trips$/);
    const tripCard = card(page, lissabon.title);
    await expect(tripCard).toContainText('5 Nächte');
    await expect(tripCard).toContainText('in 30 Tagen');
    await expect(tripCard).toContainText('Tram 28 früh fahren');
  });

  test('bearbeitet eine laufende Reise, ohne das Startdatum zu beanstanden', async ({
    page,
    goto,
    user,
  }) => {
    await addToWishlist(page.request, lissabon.id);
    await insertLisbonTrip(user.email, -1, 3);

    await goto('/trips', { waitUntil: 'hydration' });
    await expect(card(page, lissabon.title)).toContainText('läuft gerade');
    await page.getByRole('button', { name: `Reise nach ${lissabon.title} bearbeiten` }).click();
    const dialog = page.getByRole('dialog', { name: 'Reise bearbeiten' });
    await dialog.getByLabel('Enddatum').fill(inDays(4));
    await dialog.getByRole('button', { name: 'Reise speichern' }).click();

    await expect(dialog).toBeHidden();
    await expect(card(page, lissabon.title)).toContainText('5 Nächte');
  });

  test('löscht eine Reise nach der Rückfrage, das Ziel bleibt in der Wishlist', async ({
    page,
    goto,
    user,
  }) => {
    await addToWishlist(page.request, lissabon.id);
    await insertLisbonTrip(user.email, 10, 12);

    await goto('/trips', { waitUntil: 'hydration' });
    await page.getByRole('button', { name: `Reise nach ${lissabon.title} löschen` }).click();
    const confirm = page.getByRole('group', { name: `Reise nach ${lissabon.title} entfernen?` });
    await expect(confirm.getByText('Das Ziel bleibt in deiner Wishlist.')).toBeVisible();
    await confirm.getByRole('button', { name: 'Entfernen' }).click();

    await expect(page.getByText('Noch keine Reise geplant')).toBeVisible();
    await goto('/wishlist', { waitUntil: 'hydration' });
    await expect(card(page, lissabon.title)).toBeVisible();
    await expect(card(page, lissabon.title).getByText(/Geplant:/)).toHaveCount(0);
  });

  test('verhindert das Löschen eines Wishlist-Ziels mit geplanter Reise', async ({
    page,
    goto,
    user,
  }) => {
    await addToWishlist(page.request, lissabon.id);
    await insertLisbonTrip(user.email, 10, 12);

    await goto('/wishlist', { waitUntil: 'hydration' });
    await page.getByRole('button', { name: `${lissabon.title} löschen` }).click();
    await page
      .getByRole('group', { name: `${lissabon.title} entfernen?` })
      .getByRole('button', { name: 'Entfernen' })
      .click();

    await expect(
      card(page, lissabon.title).getByText('Für dieses Ziel sind noch Reisen geplant.'),
    ).toBeVisible();
  });

  test('legt per API keine Reise zu einem fremden Wishlist-Eintrag an', async ({
    page,
    user: _user,
  }) => {
    // Eintrag-ID, die es für diesen Benutzer nicht gibt
    const response = await page.request.post('/api/trips', {
      data: { wishlistId: 2_147_483_000, startDate: inDays(30), endDate: inDays(35), notes: '' },
    });

    expect(response.status()).toBe(404);
  });
});
