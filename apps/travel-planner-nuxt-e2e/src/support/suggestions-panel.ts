/**
 * SuggestionsPanel – Seitenhelfer (Page Object) für das Panel „KI-Vorschläge“.
 *
 * @remarks
 * Die Tests nutzen den Provider `mock` mit fester Antwort; ihn stellt die
 * `playwright.config.ts` für den Testserver ein. Die zusätzliche Sperre der Next.js-Tests
 * braucht es hier nicht: `@nuxt/test-utils` startet immer einen eigenen Server, nie den
 * gerade laufenden aus der Entwicklung.
 */

/* Imports */
import { expect, type Locator, type Page, type Route } from '@playwright/test';

/* Constants */
const API_PATH = '**/api/suggestions';

/* Page Object */
export class SuggestionsPanel {
  /** Antworten für die nächsten Anfragen anstelle des Servers. */
  private readonly replies: ((route: Route) => Promise<void>)[] = [];

  constructor(private readonly page: Page) {}

  /** Bereitet die Antworten des Tests vor; vor dem ersten Seitenaufruf nötig. */
  async setup(): Promise<void> {
    // Fotos der Testantwort nicht aus dem Internet laden
    await this.page.route('https://*.wikimedia.org/**', (route) => route.abort());
    await this.page.route(API_PATH, (route) => {
      const reply = route.request().method() === 'POST' ? this.replies.shift() : undefined;
      return reply ? reply(route) : route.continue();
    });
  }

  /** Beantwortet die nächste Anfrage mit diesem Status, ohne den Server zu fragen. */
  replyOnce(status: number, json: { code: string; message: string }): void {
    this.replies.push((route) => route.fulfill({ status, json }));
  }

  /** Lässt die nächste Anfrage offen, damit die Lade-Ansicht stehen bleibt. */
  holdOnce(): void {
    this.replies.push(async () => undefined);
  }

  /** Button „✦ KI-Vorschläge“ im Header. */
  openButton(): Locator {
    return this.page.getByRole('button', { name: 'KI-Vorschläge' });
  }

  /** Das Panel selbst. */
  dialog(): Locator {
    return this.page.getByRole('dialog', { name: 'KI-Vorschläge' });
  }

  /** Öffnet das Panel. */
  async open(): Promise<void> {
    await this.openButton().click();
    await expect(this.dialog()).toBeVisible();
  }

  /** Schließt das Panel. */
  async close(): Promise<void> {
    await this.dialog().getByRole('button', { name: 'Dialog schließen' }).click();
    await expect(this.dialog()).toBeHidden();
  }

  /** Klickt auf „Vorschläge holen“. */
  async submit(): Promise<void> {
    await this.dialog().getByRole('button', { name: 'Vorschläge holen' }).click();
  }

  /** Öffnet das Panel, holt Vorschläge und wartet auf die Ergebnisse. */
  async openWithResults(): Promise<void> {
    await this.open();
    await this.submit();
    await expect(this.dialog().getByRole('button', { name: 'Neue Vorschläge' })).toBeVisible();
  }

  /** Gruppe „Aus dem Katalog“ oder „Neue Ziele“. */
  group(name: 'Aus dem Katalog' | 'Neue Ziele'): Locator {
    return this.dialog().getByRole('region', { name });
  }

  /** Karte eines Vorschlags. */
  card(title: string): Locator {
    return this.dialog()
      .getByRole('article')
      .filter({ has: this.page.getByRole('heading', { name: title }) });
  }

  /** Kopfzeile der Entwickleransicht zum Auf- und Zuklappen. */
  devViewToggle(): Locator {
    return this.dialog().getByText('Entwickleransicht');
  }

  /** Wählt in der Entwickleransicht den Provider für die nächste Anfrage. */
  async selectProvider(provider: 'mock' | 'rules'): Promise<void> {
    const group = this.dialog().getByRole('radiogroup', { name: 'Provider' });
    await group.getByText(provider, { exact: true }).click();
    await expect(group.getByRole('radio', { name: provider })).toBeChecked();
  }

  /** Tab der Entwickleransicht; unsichtbar, solange sie eingeklappt ist. */
  devViewTab(name: string): Locator {
    return this.dialog().getByRole('tab', { name });
  }
}
