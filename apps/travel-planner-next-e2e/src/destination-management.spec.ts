/**
 * Eigene Reiseziele verwalten: über „+ Ziel hinzufügen“ anlegen, im Dialog
 * bearbeiten und mit Rückfrage löschen.
 *
 * @remarks
 * Inhaltlich wie `destination-management.cy.ts` der Cypress-Projekte. Eigene
 * Einträge sind Wishlist-Einträge ohne Katalog-Bezug (keine Detailseite).
 * Vorbedingungen entstehen über den Dialog (`createOwnEntry`), weil Next.js
 * dafür keine API-Route hat, nur die Server Action.
 */

/* Imports */
import type { Locator, Page } from '@playwright/test';

import { expect, test } from './support/fixtures';

/* Constants */

/** Werte für einen eigenen Eintrag (Cypress: Fixture `wishlist-entry.json`). */
const ENTRY = {
  title: 'Gardasee',
  country: 'Italien',
  description: 'Segeln, Baden und Pasta am größten See Italiens.',
  season: 'Sommer',
  tags: 'See, Sport',
  price: 640,
  duration: 7,
  imageUrl: 'https://images.unsplash.com/photo-1520769669658-f07657f5a307',
};

/* Functions */

/** Öffnet „+ Ziel hinzufügen“ im Header und liefert den Dialog. */
async function openAddDialog(page: Page): Promise<Locator> {
  await page.getByRole('banner').getByRole('button', { name: '+ Ziel hinzufügen' }).click();
  const dialog = page.getByRole('dialog', { name: 'Ziel hinzufügen' });
  await expect(dialog).toBeVisible();
  return dialog;
}

/** Legt einen eigenen Eintrag über den Dialog an und wartet auf die Wishlist. */
async function createOwnEntry(page: Page) {
  await page.goto('/destinations');
  const dialog = await openAddDialog(page);
  await fillEntryForm(dialog);
  await dialog.getByRole('button', { name: 'Zur Wishlist hinzufügen' }).click();
  await expect(page).toHaveURL(/\/wishlist$/);
}

/** Füllt das Formular im Dialog. */
async function fillEntryForm(dialog: Locator) {
  await dialog.getByLabel('Titel').fill(ENTRY.title);
  await dialog.getByLabel('Land').fill(ENTRY.country);
  await dialog.getByLabel('Beschreibung').fill(ENTRY.description);
  await dialog.getByText(ENTRY.season, { exact: true }).click();
  await dialog.getByLabel('Dauer (Tage)').fill(String(ENTRY.duration));
  await dialog.getByLabel('Preis ab (€)').fill(String(ENTRY.price));
  await dialog.getByLabel(/^Tags/).fill(ENTRY.tags);
  await dialog.getByLabel('Bild-URL').fill(ENTRY.imageUrl);
}

test.describe('Eigene Reiseziele verwalten', () => {
  test.describe('Anlegen', () => {
    test('legt ein eigenes Ziel an und zeigt es in der Wishlist', async ({ page, app, user: _user }) => {
      await page.goto('/destinations');
      const dialog = await openAddDialog(page);
      await fillEntryForm(dialog);
      // Dauer über die Voreinstellung „Kurzurlaub“ (4–6 Tage)
      await dialog.getByRole('button', { name: /Kurzurlaub/ }).click();
      await dialog.getByRole('button', { name: 'Zur Wishlist hinzufügen' }).click();

      await expect(dialog).toBeHidden();
      await expect(page).toHaveURL(/\/wishlist$/);
      const card = app.card(ENTRY.title);
      await expect(card).toContainText(ENTRY.country);
      await expect(card).toContainText(`ab ${ENTRY.price}`);
      await expect(card).toContainText('4–6 Tage');

      // Gespeichert; eigene Einträge haben keine Detailseite
      await page.reload();
      await expect(app.card(ENTRY.title)).toBeVisible();
      await expect(app.card(ENTRY.title).getByRole('link')).toHaveCount(0);
    });

    test('legt ein Ziel ohne Bild an und plant eine Reise dazu', async ({
      page,
      app,
      user: _user,
    }) => {
      await page.goto('/destinations');
      const dialog = await openAddDialog(page);
      await fillEntryForm(dialog);
      // Eine ungültige Adresse wird abgelehnt, ein leeres Feld nicht
      await dialog.getByLabel('Bild-URL').fill('gardasee.jpg');
      await dialog.getByRole('button', { name: 'Zur Wishlist hinzufügen' }).click();
      await expect(dialog).toContainText('Bitte gib eine gültige Bild-URL ein');
      await dialog.getByLabel('Bild-URL').fill('');
      await dialog.getByRole('button', { name: 'Zur Wishlist hinzufügen' }).click();

      await expect(page).toHaveURL(/\/wishlist$/);
      await expect(app.card(ENTRY.title)).toBeVisible();
      await expect(app.card(ENTRY.title).getByRole('img')).toHaveCount(0);

      // Auch das Modal und die Reisekarte kommen ohne Bild aus
      await app
        .card(ENTRY.title)
        .getByRole('button', { name: /Reise planen/ })
        .click();
      const planDialog = page.getByRole('dialog', { name: 'Reise planen' });
      const nextYear = new Date().getFullYear() + 1;
      await planDialog.getByLabel('Startdatum').fill(`${nextYear}-06-07`);
      await planDialog.getByLabel('Enddatum').fill(`${nextYear}-06-14`);
      await planDialog.getByRole('button', { name: 'Reise speichern' }).click();
      await expect(planDialog).toBeHidden();

      await page.goto('/trips');
      await expect(app.card(ENTRY.title)).toBeVisible();
      await expect(app.card(ENTRY.title).getByRole('img')).toHaveCount(0);
    });

    test('prüft die Eingaben vor dem Speichern', async ({ page, user: _user }) => {
      const requests: string[] = [];
      page.on('request', (request) => {
        // Server Actions sind POST-Anfragen mit dem Header `Next-Action`
        if (request.method() === 'POST' && request.headers()['next-action']) {
          requests.push(request.url());
        }
      });
      await page.goto('/destinations');
      const dialog = await openAddDialog(page);

      await dialog.getByRole('button', { name: 'Zur Wishlist hinzufügen' }).click();

      await expect(dialog).toContainText('Bitte gib einen Titel ein.');
      await expect(dialog).toContainText('Bitte gib ein Land ein.');
      await expect(dialog).toContainText('Die Beschreibung muss mindestens 10 Zeichen lang sein.');

      // Höchstdauer muss länger als die Dauer sein
      await dialog.getByLabel('Dauer (Tage)').fill('7');
      await dialog.getByLabel('Höchstdauer (optional)').fill('5');
      await dialog.getByRole('button', { name: 'Zur Wishlist hinzufügen' }).click();
      await expect(dialog).toContainText('Die Höchstdauer muss länger als die Dauer sein.');

      expect(requests).toHaveLength(0);
    });

    test('verwirft den Dialog ohne zu speichern', async ({ page, user: _user }) => {
      await page.goto('/destinations');
      let dialog = await openAddDialog(page);
      await dialog.getByLabel('Titel').fill(ENTRY.title);

      await page.getByRole('button', { name: 'Dialog schließen' }).click();
      await expect(dialog).toBeHidden();

      // Neu geöffnet startet das Formular leer
      dialog = await openAddDialog(page);
      await expect(dialog.getByLabel('Titel')).toHaveValue('');
    });
  });

  test.describe('Bearbeiten und Löschen', () => {
    test.beforeEach(async ({ page, user: _user }) => {
      await createOwnEntry(page);
    });

    test('ändert einen eigenen Eintrag im Dialog', async ({ page, app }) => {
      await page.goto('/wishlist');
      await page.getByRole('button', { name: `${ENTRY.title} bearbeiten` }).click();
      const dialog = page.getByRole('dialog', { name: 'Eintrag bearbeiten' });
      await expect(dialog.getByLabel('Titel')).toHaveValue(ENTRY.title);

      await dialog.getByLabel('Titel').fill('Comer See');
      await dialog.getByLabel('Preis ab (€)').fill('720');
      await dialog.getByRole('button', { name: 'Änderungen speichern' }).click();

      await expect(dialog).toBeHidden();
      await expect(app.card('Comer See')).toContainText('ab 720');
      await page.reload();
      await expect(app.card('Comer See')).toBeVisible();
      await expect(app.card(ENTRY.title)).toHaveCount(0);
    });

    test('löscht einen eigenen Eintrag nach der Rückfrage', async ({ page }) => {
      await page.goto('/wishlist');

      await page.getByRole('button', { name: `${ENTRY.title} löschen` }).click();
      await page
        .getByRole('group', { name: `${ENTRY.title} entfernen?` })
        .getByRole('button', { name: 'Entfernen' })
        .click();

      await expect(page.getByText('Deine Wishlist ist noch leer')).toBeVisible();
    });
  });
});
