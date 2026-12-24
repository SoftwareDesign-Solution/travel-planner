/**
 * SuggestionsPanel – Seitenhelfer (Page Object) für das Panel „KI-Vorschläge“.
 *
 * @remarks
 * Die Tests nutzen immer den Provider `mock` mit fester Antwort. Der Server auf Port 3000
 * kann aber der eigene `next dev` mit `AI_PROVIDER=llm` in der `.env` sein. Deshalb
 * zweifach abgesichert, damit nie ein Test ein echtes Sprachmodell aufruft:
 * 1. `mock` ist im `localStorage` vorgewählt, wie über die Entwickleransicht.
 * 2. Jede Anfrage wird geprüft. Eine an `llm` oder ohne Provider verlässt den Browser
 *    nicht, und der Test schlägt fehl ({@link SuggestionsPanel.blockedRequests}).
 */

/* Imports */
import { expect, type Locator, type Page, type Route } from '@playwright/test';

/* Constants */
const API_PATH = '**/api/suggestions';

/** Schlüssel aus `hooks/useSuggestions.ts` der App. */
const PROVIDER_STORAGE_KEY = 'travel-planner:suggest-provider';

/** Provider ohne KI. */
const FREE_PROVIDERS = ['mock', 'rules'];

/* Page Object */
export class SuggestionsPanel {
  /** Verhinderte Anfragen; muss am Ende jedes Tests leer sein. */
  readonly blockedRequests: string[] = [];

  /** Antworten für die nächsten Anfragen anstelle des Servers. */
  private readonly replies: ((route: Route) => Promise<void>)[] = [];

  constructor(private readonly page: Page) {}

  /** Wählt `mock` vor und überwacht alle Anfragen; vor dem ersten Seitenaufruf nötig. */
  async setup(): Promise<void> {
    await this.page.addInitScript(
      (key) => localStorage.setItem(key, 'mock'),
      PROVIDER_STORAGE_KEY,
    );
    // Fotos der Testantwort nicht aus dem Internet laden
    await this.page.route('https://*.wikimedia.org/**', (route) => route.abort());
    await this.page.route(API_PATH, async (route) => {
      const request = route.request();
      if (request.method() !== 'POST') return route.continue();

      const body = request.postData() ?? '';
      const { provider } = JSON.parse(body) as { provider?: string };
      if (!provider || !FREE_PROVIDERS.includes(provider)) {
        this.blockedRequests.push(body);
        return route.abort();
      }
      const reply = this.replies.shift();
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

  /** Öffnet das Panel; wiederholt den Klick, falls er vor der Hydration verloren geht. */
  async open(): Promise<void> {
    await expect(async () => {
      await this.openButton().click({ timeout: 1_000 });
      await expect(this.dialog()).toBeVisible({ timeout: 1_000 });
    }).toPass();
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
    return this.dialog().getByText(/Entwickleransicht$/);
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
