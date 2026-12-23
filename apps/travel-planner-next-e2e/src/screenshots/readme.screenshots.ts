/**
 * Screenshots der App für die README (`docs/screenshots/`).
 *
 * @remarks
 * Kein Test im eigentlichen Sinn: Der Lauf legt einen Testbenutzer an, füllt
 * Wishlist und Reisen und fotografiert die wichtigsten Seiten. Gemerkte Ziele
 * entstehen über die Oberfläche, Reisen direkt in der Datenbank (`insertTrip`),
 * damit auch eine laufende und eine vergangene Reise zu sehen sind. Daten liegen
 * relativ zum heutigen Tag. Den Testbenutzer löscht `global-teardown.ts`.
 *
 * Aufruf: `pnpm next:screenshots` (Konfiguration `playwright.screenshots.config.ts`).
 */

/* Imports */
import { fileURLToPath } from 'node:url';

import type { Locator, Page } from '@playwright/test';

import {
  addToWishlistViaUi,
  createUserData,
  expect,
  registerViaUi,
  test,
} from '../support/fixtures';
import { insertTrip } from '../support/test-trips';

/* Constants */

/** Zielordner der Bilder im Repository. */
const SCREENSHOT_DIR = fileURLToPath(new URL('../../../../docs/screenshots/', import.meta.url));

/* Functions */

/** Datum in `days` Tagen als `JJJJ-MM-TT` (lokaler Kalendertag). */
function inDays(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

/**
 * Wartet, bis die sichtbaren Bilder geladen sind (Kartenbilder kommen von Unsplash).
 *
 * @remarks
 * Nur Bilder im sichtbaren Bereich: Karten weiter unten laden mit `loading="lazy"`
 * erst beim Scrollen und würden sonst nie fertig. Lädt ein Bild nicht innerhalb
 * von 15 Sekunden, entsteht der Screenshot trotzdem (mit Platzhalter).
 */
async function waitForImages(page: Page) {
  await page
    .waitForFunction(
      () =>
        Array.from(document.images)
          .filter((image) => {
            const box = image.getBoundingClientRect();
            return box.bottom > 0 && box.top < window.innerHeight && box.width > 0;
          })
          .every((image) => image.complete && image.naturalWidth > 0),
      undefined,
      { timeout: 15_000 },
    )
    .catch(() => console.warn('Nicht alle Bilder geladen – Screenshot trotzdem erstellt.'));
}

/** Speichert einen Screenshot des sichtbaren Bereichs unter `docs/screenshots/<name>.png`. */
async function shoot(page: Page, name: string) {
  await waitForImages(page);
  await page.screenshot({ path: `${SCREENSHOT_DIR}${name}.png` });
}

/** Klickt einen Button, bis der Dialog offen ist (ein Klick vor der Hydration geht verloren). */
async function openDialog(page: Page, button: Locator, title: string): Promise<Locator> {
  const dialog = page.getByRole('dialog', { name: title });
  await expect(async () => {
    await button.click({ timeout: 1_000 });
    await expect(dialog).toBeVisible({ timeout: 1_000 });
  }).toPass();
  return dialog;
}

/* Screenshots */

test('Screenshots für die README', async ({ page }) => {
  test.setTimeout(180_000);
  const databaseUrl = process.env['DATABASE_URL']!;

  // Öffentlich: Katalog, Detailseite, Login
  await page.goto('/destinations');
  await shoot(page, '01-katalog');

  await page.goto('/destinations/kyoto-jp');
  await shoot(page, '02-detailseite');

  await page.goto('/login');
  await shoot(page, '03-login');

  // Angemeldet: Wishlist mit vier Zielen, dazu eine laufende, eine kommende und eine vergangene Reise
  const user = createUserData('Mia', 'Muster');
  await registerViaUi(page, user);
  for (const title of ['Lissabon', 'Kyoto', 'Edinburgh', 'Kreta']) {
    await addToWishlistViaUi(page, title);
  }
  await insertTrip(databaseUrl, {
    email: user.email,
    title: 'Edinburgh',
    startDate: inDays(-2),
    endDate: inDays(2),
    notes: 'Hotel in der Old Town, Castle-Tickets sind gebucht.',
  });
  await insertTrip(databaseUrl, {
    email: user.email,
    title: 'Kyoto',
    startDate: inDays(110),
    endDate: inDays(120),
    notes: 'Kirschblüte am Philosophenweg, Ryokan in Gion.',
  });
  await insertTrip(databaseUrl, {
    email: user.email,
    title: 'Kreta',
    startDate: inDays(-100),
    endDate: inDays(-91),
  });

  await page.goto('/wishlist');
  await shoot(page, '04-wishlist');

  const dialog = await openDialog(
    page,
    page.getByRole('button', { name: 'Reise planen: Lissabon' }),
    'Reise planen',
  );
  await dialog.getByLabel('Startdatum').fill(inDays(40));
  await dialog.getByLabel('Enddatum').fill(inDays(45));
  await dialog.getByLabel('Notizen').fill('Tram 28 früh fahren, Pastéis in Belém.');
  await expect(dialog.getByText('5 Nächte · passt zur empfohlenen Dauer')).toBeVisible();
  await shoot(page, '05-reise-planen');
  await dialog.getByRole('button', { name: 'Reise speichern' }).click();
  await expect(dialog).toBeHidden();

  await page.goto('/trips');
  await shoot(page, '06-meine-reisen');
});
