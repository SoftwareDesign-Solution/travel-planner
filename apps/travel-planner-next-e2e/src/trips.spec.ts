/**
 * Reiseplanung: Reisen zu Wishlist-Zielen anlegen, prüfen, bearbeiten und löschen.
 *
 * @remarks
 * Inhaltlich wie `trips.cy.ts` der React-App. Jeder Test hat einen eigenen,
 * über das Formular angemeldeten Benutzer (Fixture `user`); das Ziel kommt über
 * den Katalog in die Wishlist (`addToWishlistViaUi`). Eine laufende Reise lässt
 * sich über die Oberfläche nicht anlegen (Startdatum in der Vergangenheit),
 * dafür schreibt `insertTrip` direkt in die Datenbank.
 *
 * Next.js rendert auf dem Server: Ein Klick vor der Hydration öffnet keinen
 * Dialog. `openDialog` wiederholt den Klick deshalb, bis der Dialog da ist
 * (wie `AppPage.search`). Daten liegen relativ zum heutigen Tag.
 */

/* Imports */
import type { Locator, Page } from '@playwright/test';

import { CATALOG } from './support/catalog';
import { addToWishlistViaUi, expect, test } from './support/fixtures';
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

/** Klickt einen Button, bis der Dialog mit diesem Titel offen ist. */
async function openDialog(page: Page, button: Locator, title: string): Promise<Locator> {
  const dialog = page.getByRole('dialog', { name: title });
  await expect(async () => {
    await button.click({ timeout: 1_000 });
    await expect(dialog).toBeVisible({ timeout: 1_000 });
  }).toPass();
  return dialog;
}

/** Karte einer Reise bzw. eines Wishlist-Eintrags anhand des Titels. */
function card(page: Page, title: string) {
  return page.locator('article').filter({ hasText: title });
}

test.describe('Reiseplanung', () => {
  test('leitet ohne Anmeldung von /trips zum Login um', async ({ page }) => {
    await page.goto('/trips');

    await expect(page).toHaveURL(/\/login\?redirect=%2Ftrips$/);
  });

  test('zeigt ohne Reisen den Leerzustand mit Weg zur Wishlist', async ({
    page,
    app,
    user: _user,
  }) => {
    await page.goto('/destinations');
    await app.mainNav().getByRole('link', { name: 'Meine Reisen' }).click();

    await expect(app.heading()).toContainText('Meine Reisen');
    await expect(page.getByText('Noch keine Reise geplant')).toBeVisible();
    await page.getByRole('main').getByRole('link', { name: 'Zur Wishlist' }).click();
    await expect(page).toHaveURL(/\/wishlist$/);
  });

  test('plant eine Reise aus der Wishlist und prüft die Daten vorher', async ({
    page,
    user: _user,
  }) => {
    await addToWishlistViaUi(page, lissabon.title);
    await page.goto('/wishlist');
    const dialog = await openDialog(
      page,
      page.getByRole('button', { name: `Reise planen: ${lissabon.title}` }),
      'Reise planen',
    );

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
    user,
  }) => {
    await addToWishlistViaUi(page, lissabon.title);
    await insertTrip(process.env['DATABASE_URL']!, {
      email: user.email,
      title: lissabon.title,
      startDate: inDays(-1),
      endDate: inDays(3),
    });

    await page.goto('/trips');
    await expect(card(page, lissabon.title)).toContainText('läuft gerade');
    const dialog = await openDialog(
      page,
      page.getByRole('button', { name: `Reise nach ${lissabon.title} bearbeiten` }),
      'Reise bearbeiten',
    );
    await dialog.getByLabel('Enddatum').fill(inDays(4));
    await dialog.getByRole('button', { name: 'Reise speichern' }).click();

    await expect(dialog).toBeHidden();
    await expect(card(page, lissabon.title)).toContainText('5 Nächte');
  });

  test('löscht eine Reise nach der Rückfrage, das Ziel bleibt in der Wishlist', async ({
    page,
    user,
  }) => {
    await addToWishlistViaUi(page, lissabon.title);
    await insertTrip(process.env['DATABASE_URL']!, {
      email: user.email,
      title: lissabon.title,
      startDate: inDays(10),
      endDate: inDays(12),
    });

    await page.goto('/trips');
    const confirm = page.getByRole('group', { name: `Reise nach ${lissabon.title} entfernen?` });
    await expect(async () => {
      await page
        .getByRole('button', { name: `Reise nach ${lissabon.title} löschen` })
        .click({ timeout: 1_000 });
      await expect(confirm).toBeVisible({ timeout: 1_000 });
    }).toPass();
    await expect(confirm.getByText('Das Ziel bleibt in deiner Wishlist.')).toBeVisible();
    await confirm.getByRole('button', { name: 'Entfernen' }).click();

    await expect(page.getByText('Noch keine Reise geplant')).toBeVisible();
    await page.goto('/wishlist');
    await expect(card(page, lissabon.title)).toBeVisible();
    await expect(card(page, lissabon.title).getByText(/Geplant:/)).toHaveCount(0);
  });

  test('verhindert das Löschen eines Wishlist-Ziels mit geplanter Reise', async ({
    page,
    user,
  }) => {
    await addToWishlistViaUi(page, lissabon.title);
    await insertTrip(process.env['DATABASE_URL']!, {
      email: user.email,
      title: lissabon.title,
      startDate: inDays(10),
      endDate: inDays(12),
    });

    await page.goto('/wishlist');
    const confirm = page.getByRole('group', { name: `${lissabon.title} entfernen?` });
    await expect(async () => {
      await page
        .getByRole('button', { name: `${lissabon.title} löschen` })
        .click({ timeout: 1_000 });
      await expect(confirm).toBeVisible({ timeout: 1_000 });
    }).toPass();
    await confirm.getByRole('button', { name: 'Entfernen' }).click();

    await expect(
      card(page, lissabon.title).getByText('Für dieses Ziel sind noch Reisen geplant.'),
    ).toBeVisible();
    await page.reload();
    await expect(card(page, lissabon.title)).toBeVisible();
  });
});
