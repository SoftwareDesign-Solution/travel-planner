/**
 * Reisezeitraum: auf der Wishlist-Seite festlegen, ändern und entfernen.
 *
 * @remarks
 * Inhaltlich wie `travel-period.spec.ts` der Next.js-App. Der Test wählt Tage im
 * nächsten Monat, damit er an jedem Datum funktioniert: Vergangene Tage sind im
 * Kalender gesperrt.
 */

/* Imports */
import type { Locator, Page } from '@playwright/test';

import { expect, test } from './support/fixtures';

/* Functions */

/** Öffnet den Kalender über den angegebenen Button der Leiste. */
async function openDialog(page: Page, buttonName: string): Promise<Locator> {
  await page.getByRole('button', { name: buttonName }).click();
  const dialog = page.getByRole('dialog', { name: 'Reisezeitraum festlegen' });
  await expect(dialog).toBeVisible();
  return dialog;
}

/** Tag des angezeigten Monats über seinen vollen Namen, z. B. „Sonntag, 10. Januar 2027“. */
function day(dialog: Locator, dayOfMonth: number): Locator {
  return dialog.getByRole('button', { name: new RegExp(`, ${dayOfMonth}\\. `) });
}

test.describe('Reisezeitraum', () => {
  test('lässt sich festlegen, ändern und entfernen', async ({ page, goto, user: _user }) => {
    await goto('/wishlist', { waitUntil: 'hydration' });
    const summary = page.getByRole('region', { name: 'Übersicht' });
    await expect(summary).toContainText('Noch offen');

    // Festlegen: erst nach dem zweiten Klick lässt sich speichern
    let dialog = await openDialog(page, 'Zeitraum festlegen');
    const submit = dialog.getByRole('button', { name: 'Übernehmen' });
    await dialog.getByRole('button', { name: 'Zum nächsten Monat' }).click();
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
    await goto('/wishlist', { waitUntil: 'hydration' });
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

  test('verwirft die Auswahl beim Abbrechen', async ({ page, goto, user: _user }) => {
    await goto('/wishlist', { waitUntil: 'hydration' });
    const dialog = await openDialog(page, 'Zeitraum festlegen');
    await dialog.getByRole('button', { name: 'Zum nächsten Monat' }).click();
    await day(dialog, 10).click();
    await day(dialog, 20).click();
    await dialog.getByRole('button', { name: 'Abbrechen' }).click();

    await expect(page.getByRole('region', { name: 'Übersicht' })).toContainText('Noch offen');
  });

  test('lässt sich mit der Tastatur bedienen', async ({ page, goto, user: _user }) => {
    await goto('/wishlist', { waitUntil: 'hydration' });
    const dialog = await openDialog(page, 'Zeitraum festlegen');
    await dialog.getByRole('button', { name: 'Zum nächsten Monat' }).click();
    await day(dialog, 10).focus();
    await page.keyboard.press('Enter');
    await expect(dialog.getByText('Wähle jetzt das Ende.')).toBeVisible();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');

    await expect(dialog.getByText('· 7 Tage')).toBeVisible();
  });
});
