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
 * Für „KI-Vorschläge“ antwortet der Provider `mock`; seine Testtexte ersetzt der Lauf durch
 * ein vorbereitetes Beispiel. Ein echtes Sprachmodell wird nie aufgerufen.
 *
 * Aufruf: `pnpm next:screenshots` (Konfiguration `playwright.screenshots.config.ts`).
 */

/* Imports */
import type { Locator, Page } from '@playwright/test';

import { fileURLToPath } from 'node:url';

import {
  addToWishlistViaUi,
  createUserData,
  expect,
  registerViaUi,
  test,
} from '../support/fixtures';
import { SuggestionsPanel } from '../support/suggestions-panel';
import { databaseUrl, insertTrip } from '../support/test-trips';

/* Constants */

/** Zielordner der Bilder im Repository. */
const SCREENSHOT_DIR = fileURLToPath(new URL('../../../../docs/screenshots/', import.meta.url));

/** Begründungen für die Katalogtreffer von `mock`. */
const EXAMPLE_REASONS: Record<string, string> = {
  Lissabon: 'Mildes Klima, viel Kultur und mit fünf Tagen gut für einen Kurztrip.',
  Amalfiküste: 'Italienische Küche und Küstenorte, am schönsten von Mai bis September.',
};

/** Neues Ziel anstelle von Porto aus `mock`. */
const EXAMPLE_SUGGESTION = {
  title: 'Rom',
  country: 'Italien',
  slug: 'rom-it',
  description:
    'Die Ewige Stadt verbindet antike Stätten, prachtvolle Kirchen und lebendige Plätze.',
  season: 'Frühling',
  tags: ['Städtereise', 'Kultur', 'Kulinarik'],
  price: 690,
  duration: 5,
  durationMax: null,
  imageUrl:
    'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f5/Rome_Skyline_%288012016319%29.jpg/1280px-Rome_Skyline_%288012016319%29.jpg',
  fit: 'gut',
  matches: ['Städtereise', 'Kultur'],
  warnings: [],
  reason: 'Passt zu deinen Städtereisen und bietet Kultur für mehrere Tage.',
  details: {
    flightTime: 'ca. 2 h',
    language: 'Italienisch',
    monthlyRatings: [3, 3, 4, 5, 5, 4, 3, 3, 4, 5, 4, 3],
    priceDescription: 'Flug und Hotel im Stadtzentrum',
    costs: [
      { label: 'Hotel pro Nacht', value: '110 €' },
      { label: 'Flug hin und zurück', value: '180 €' },
    ],
    coordinates: { latitude: 41.9028, longitude: 12.4964 },
    highlights: [
      { title: 'Kolosseum', description: 'Das größte Amphitheater der Antike.' },
      { title: 'Petersdom', description: 'Papstbasilika mit Michelangelos Kuppel.' },
      { title: 'Trevi-Brunnen', description: 'Barocker Brunnen mitten in der Altstadt.' },
    ],
  },
};

/* Interfaces / Types */

/** Katalogtreffer, soweit hier gebraucht. */
interface ExistingHit {
  destination: { title: string };
  reason: string;
}

/** Zeile der Antwort von `POST /api/suggestions`, soweit hier gebraucht. */
type SuggestLine =
  | { type: 'existing'; hit: ExistingHit }
  | { type: 'suggestion'; suggestion: unknown }
  | { type: 'done'; response: { existing: ExistingHit[]; suggestions: unknown[] } }
  | { type: 'diagnostics' };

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
 * erst beim Scrollen und würden sonst nie fertig. Dauert es länger als 15 Sekunden,
 * entsteht der Screenshot trotzdem (mit Platzhalter).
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
          // Auch ein gescheitertes Bild ist `complete`; darauf zu warten, hilft nicht
          .every((image) => image.complete),
      undefined,
      { timeout: 15_000 },
    )
    .catch(() => console.warn('Nicht alle Bilder geladen – Screenshot trotzdem erstellt.'));
}

/** Meldet Bilder, die nicht geladen werden konnten. */
async function warnAboutBrokenImages(page: Page, name: string) {
  const broken = await page.evaluate(() =>
    Array.from(document.images)
      .filter((image) => image.complete && image.naturalWidth === 0)
      .map((image) => image.alt || image.src),
  );
  if (broken.length > 0) console.warn(`${name}: Bild fehlt für ${broken.join(', ')}`);
}

/** Holt nacheinander jedes Bild in den sichtbaren Bereich, damit auch `loading="lazy"` lädt. */
async function scrollThroughImages(page: Page) {
  for (const image of await page.getByRole('main').locator('img').all()) {
    await image.scrollIntoViewIfNeeded();
    await waitForImages(page);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
}

/**
 * Speichert einen Screenshot unter `docs/screenshots/<name>.png`.
 *
 * @param options - `fullPage`: ganze Seite statt nur des sichtbaren Bereichs
 */
async function shoot(page: Page, name: string, { fullPage = false } = {}) {
  // Maus aus dem Bild, sonst ist eine Karte hervorgehoben
  await page.mouse.move(0, 0);
  if (fullPage) await scrollThroughImages(page);
  await waitForImages(page);
  await warnAboutBrokenImages(page, name);
  await page.screenshot({ path: `${SCREENSHOT_DIR}${name}.png`, fullPage });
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

/** Katalogtreffer mit Begründung aus {@link EXAMPLE_REASONS}. */
function toExampleHit(hit: ExistingHit): ExistingHit {
  return { ...hit, reason: EXAMPLE_REASONS[hit.destination.title] ?? hit.reason };
}

/** Lässt `mock` antworten und setzt die Beispieltexte ein. */
async function mockSuggestions(page: Page) {
  await page.route('**/api/suggestions', async (route) => {
    if (route.request().method() !== 'POST') return route.continue();
    // Provider fest vorgeben, auch wenn in der `.env` ein Sprachmodell eingestellt ist
    const response = await route.fetch({ postData: { provider: 'mock', mode: 'hybrid' } });
    const lines = (await response.text())
      .trim()
      .split('\n')
      .map((text) => {
        const line = JSON.parse(text) as SuggestLine;
        if (line.type === 'existing') return { ...line, hit: toExampleHit(line.hit) };
        if (line.type === 'suggestion') return { ...line, suggestion: EXAMPLE_SUGGESTION };
        if (line.type !== 'done') return line;
        const existing = line.response.existing.map(toExampleHit);
        return {
          ...line,
          response: { ...line.response, existing, suggestions: [EXAMPLE_SUGGESTION] },
        };
      });
    await route.fulfill({
      response,
      body: lines.map((line) => `${JSON.stringify(line)}\n`).join(''),
    });
  });
}

/* Screenshots */

test('Screenshots für die README', async ({ page }) => {
  test.setTimeout(180_000);

  // Öffentlich: Katalog, Detailseite, Login
  await page.goto('/destinations');
  // Sonst zeigt das Bild noch „Reiseziele werden geladen …“
  await expect(page.getByRole('heading', { name: 'Kyoto' })).toBeVisible();
  await shoot(page, '01-katalog');

  await page.goto('/destinations/kyoto-jp');
  await expect(page.getByRole('heading', { level: 1, name: 'Kyoto' })).toBeVisible();
  await shoot(page, '02-detailseite', { fullPage: true });

  await page.goto('/login');
  await shoot(page, '03-login');

  // Angemeldet: Wishlist mit vier Zielen, dazu eine laufende, eine kommende und eine vergangene Reise
  const user = createUserData('Mia', 'Muster');
  await registerViaUi(page, user);
  for (const title of ['Lissabon', 'Kyoto', 'Edinburgh', 'Kreta']) {
    await addToWishlistViaUi(page, title);
  }
  await insertTrip(databaseUrl(), {
    email: user.email,
    title: 'Edinburgh',
    startDate: inDays(-2),
    endDate: inDays(2),
    notes: 'Hotel in der Old Town, Castle-Tickets sind gebucht.',
  });
  await insertTrip(databaseUrl(), {
    email: user.email,
    title: 'Kyoto',
    startDate: inDays(110),
    endDate: inDays(120),
    notes: 'Kirschblüte am Philosophenweg, Ryokan in Gion.',
  });
  await insertTrip(databaseUrl(), {
    email: user.email,
    title: 'Kreta',
    startDate: inDays(-100),
    endDate: inDays(-91),
  });

  await page.goto('/wishlist');
  // Reisezeitraum festlegen, er steht auch in den KI-Vorschlägen
  const period = await openDialog(
    page,
    page.getByRole('button', { name: 'Zeitraum festlegen' }),
    'Reisezeitraum festlegen',
  );
  await period.getByRole('button', { name: /nächsten Monat/i }).click();
  await period.getByRole('grid').getByText('10', { exact: true }).click();
  await period.getByRole('grid').getByText('20', { exact: true }).click();
  await period.getByRole('button', { name: 'Übernehmen' }).click();
  await expect(period).toBeHidden();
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
  await expect(page.getByRole('heading', { name: 'Edinburgh' })).toBeVisible();
  await shoot(page, '06-meine-reisen');

  // KI-Vorschläge: Panel mit Ergebnissen, danach die Detailseite des neuen Ziels
  await mockSuggestions(page);
  await page.goto('/wishlist');
  const panel = new SuggestionsPanel(page);
  await panel.openWithResults();
  // Beide Gruppen zeigen: unten das neue Ziel, darüber ein Katalogtreffer
  await panel.card('Rom').scrollIntoViewIfNeeded();
  await expect(panel.card('Rom').getByRole('button', { name: 'Rom ausblenden' })).toBeInViewport();
  await shoot(page, '07-ki-vorschlaege');

  await panel.card('Rom').getByRole('button', { name: 'Rom prüfen und hinzufügen' }).click();
  const form = page.getByRole('dialog', { name: 'Ziel hinzufügen' });
  await form.getByRole('button', { name: 'Ziel speichern' }).click();
  // Der Server sucht dabei die Fotos der Höhepunkte bei Wikimedia
  await expect(form).toBeHidden({ timeout: 30_000 });
  await page.goto('/destinations/rom-it');
  await expect(page.getByRole('heading', { level: 1, name: 'Rom' })).toBeVisible();
  await shoot(page, '08-ki-detailseite', { fullPage: true });
});
