/**
 * Reisezeitraum: auf der Wishlist-Seite festlegen, ändern und entfernen.
 *
 * @remarks
 * Der Test wählt Tage im nächsten Monat, damit er an jedem Datum funktioniert:
 * Vergangene Tage sind im Kalender gesperrt. `openDialog` wiederholt den Klick, bis
 * der Dialog offen ist (Klick vor der Hydration, wie in `trips.spec.ts`).
 */

/* Imports */
import type { Locator, Page } from '@playwright/test';

import { expect, test } from './support/fixtures';

/* Functions */

/** Öffnet den Kalender über den angegebenen Button der Leiste. */
async function openDialog(page: Page, buttonName: string): Promise<Locator> {
  const dialog = page.getByRole('dialog', { name: 'Reisezeitraum festlegen' });
  await expect(async () => {
    await page.getByRole('button', { name: buttonName }).click({ timeout: 1_000 });
    await expect(dialog).toBeVisible({ timeout: 1_000 });
  }).toPass();
  return dialog;
}

/** Tag des angezeigten Monats, z. B. `10`. */
function day(dialog: Locator, dayOfMonth: number): Locator {
  return dialog.getByRole('grid').getByText(String(dayOfMonth), { exact: true });
}

test.describe('Reisezeitraum', () => {
  test('lässt sich festlegen, ändern und entfernen', async ({ page, user: _user }) => {
    await page.goto('/wishlist');
    const summary = page.getByRole('region', { name: 'Übersicht' });
    await expect(summary).toContainText('Noch offen');

    // Festlegen: erst nach dem zweiten Klick lässt sich speichern
    let dialog = await openDialog(page, 'Zeitraum festlegen');
    const submit = dialog.getByRole('button', { name: 'Übernehmen' });
    await dialog.getByRole('button', { name: /nächsten Monat/i }).click();
    await day(dialog, 10).click();
    await expect(submit).toBeDisabled();
    await day(dialog, 20).click();
    await expect(dialog.getByText('· 10 Tage')).toBeVisible();
    await submit.click();
    await expect(dialog).toBeHidden();
    await expect(summary).toContainText(/10\. \S+ – 20\. \S+ · 10 Tage/);

    // Der Zeitraum ist gespeichert, nicht nur im Browser
    await page.reload();
    await expect(summary).toContainText('10 Tage');

    // Ändern: Kalender zeigt den gespeicherten Zeitraum, der nächste Klick beginnt neu
    dialog = await openDialog(page, 'Reisezeitraum ändern');
    await expect(dialog.getByText('· 10 Tage')).toBeVisible();
    await day(dialog, 12).click();
    await day(dialog, 15).click();
    await dialog.getByRole('button', { name: 'Übernehmen' }).click();
    await expect(summary).toContainText('3 Tage');

    // Entfernen
    dialog = await openDialog(page, 'Reisezeitraum ändern');
    await dialog.getByRole('button', { name: 'Zeitraum entfernen' }).click();
    await expect(summary).toContainText('Noch offen');
  });

  test('verwirft die Auswahl beim Abbrechen', async ({ page, user: _user }) => {
    await page.goto('/wishlist');
    const dialog = await openDialog(page, 'Zeitraum festlegen');
    await dialog.getByRole('button', { name: /nächsten Monat/i }).click();
    await day(dialog, 10).click();
    await day(dialog, 20).click();
    await dialog.getByRole('button', { name: 'Abbrechen' }).click();

    await expect(page.getByRole('region', { name: 'Übersicht' })).toContainText('Noch offen');
  });
});
