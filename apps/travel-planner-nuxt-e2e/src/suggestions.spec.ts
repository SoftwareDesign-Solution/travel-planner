/**
 * KI-Vorschläge: Panel, Übernahme in die Wishlist, Fehler, Tageslimit und Entwickleransicht.
 *
 * @remarks
 * Alle Anfragen gehen an den Provider `mock`, der immer Lissabon und die Amalfiküste aus
 * dem Katalog und Porto als neues Ziel liefert. Der Testserver startet ohne Modell
 * (`playwright.config.ts`), ein echtes Sprachmodell ist also nicht erreichbar. Fehler und
 * Tageslimit lassen sich mit `mock` nicht auslösen; dort antwortet der Test anstelle des
 * Servers. Was der Server in diesen Fällen tut, prüfen die Unit-Tests der App
 * (`server/api/suggestions/index.post.spec.ts`).
 */

/* Imports */
import { CATALOG } from './support/catalog';
import { expect, registerUser, test } from './support/fixtures';

const { lissabon } = CATALOG;

/** Neues Ziel aus der Antwort von `mock`. */
const PORTO = { title: 'Porto', slug: 'porto-pt' };

test.describe('KI-Vorschläge', () => {
  test('zeigt Treffer aus dem Katalog und neue Ziele getrennt', async ({ goto, panel, user: _user }) => {
    await goto('/wishlist', { waitUntil: 'hydration' });
    await panel.openWithResults();

    await expect(panel.group('Aus dem Katalog').getByRole('article')).toHaveCount(2);
    await expect(panel.group('Aus dem Katalog')).toContainText('Amalfiküste');
    await expect(panel.group('Neue Ziele').getByRole('article')).toHaveCount(1);
    await expect(panel.card(lissabon.title)).toContainText('passt sehr gut');
    // Unbekanntes wird benannt, nicht geraten
    await expect(panel.card(PORTO.title)).toContainText('Neu – nicht im Katalog');
    await expect(panel.card(PORTO.title)).toContainText('Preis unbekannt');
  });

  test('beschränkt sich auf die gewählte Datenquelle', async ({ goto, panel, user: _user }) => {
    await goto('/wishlist', { waitUntil: 'hydration' });
    await panel.open();
    await panel.dialog().getByRole('radio', { name: /^Extern/ }).check();
    await panel.submit();

    await expect(panel.card(PORTO.title)).toBeVisible();
    await expect(panel.dialog()).toContainText('Quelle: Extern');
    await expect(panel.group('Aus dem Katalog')).toBeHidden();
  });

  test('merkt ein Katalogziel direkt aus dem Panel', async ({ app, goto, panel, user: _user }) => {
    await goto('/wishlist', { waitUntil: 'hydration' });
    await panel.openWithResults();

    const card = panel.card(lissabon.title);
    await card.getByRole('button', { name: `${lissabon.title} zur Wishlist hinzufügen` }).click();
    await expect(card.getByRole('button', { name: 'In deiner Wishlist' })).toBeDisabled();

    // Das Panel bleibt offen, die Wishlist dahinter ist schon aktuell
    await panel.close();
    await expect(app.cards()).toHaveCount(1);
    await expect(app.card(lissabon.title)).toBeVisible();
  });

  test('speichert ein neues Ziel erst nach der Prüfung und zeigt seine Detailseite', async ({
    page,
    app,
    goto,
    panel,
    user: _user,
  }) => {
    await goto('/wishlist', { waitUntil: 'hydration' });
    await panel.openWithResults();
    const card = panel.card(PORTO.title);
    const review = card.getByRole('button', { name: `${PORTO.title} prüfen und hinzufügen` });
    const form = page.getByRole('dialog', { name: 'Ziel hinzufügen' });

    // Schließen speichert nichts
    await review.click();
    await expect(form.getByLabel('Titel')).toHaveValue(PORTO.title);
    await form.getByRole('button', { name: 'Dialog schließen' }).click();
    await expect(form).toBeHidden();
    await expect(review).toBeVisible();

    // Den unbekannten Preis muss der Benutzer ergänzen
    await review.click();
    await form.getByRole('button', { name: 'Ziel speichern' }).click();
    await expect(form.getByText('Bitte gib einen Preis ein.')).toBeVisible();
    await form.getByLabel('Preis ab (€)').fill('480');
    await form.getByRole('button', { name: 'Ziel speichern' }).click();
    await expect(form).toBeHidden();
    await expect(card.getByRole('button', { name: 'In deiner Wishlist' })).toBeDisabled();

    await panel.close();
    await app.card(PORTO.title).getByRole('link', { name: PORTO.title }).click();
    await expect(page).toHaveURL(new RegExp(`/destinations/${PORTO.slug}$`));
    await expect(app.heading()).toContainText(PORTO.title);
    await expect(page.getByText('Angaben der KI')).toBeVisible();
    await expect(page.getByText('Portugiesisch')).toBeVisible();
  });

  test('blendet Vorschläge aus und behält die übrigen beim Seitenwechsel', async ({ page, app, goto, panel, user: _user }) => {
    await goto('/wishlist', { waitUntil: 'hydration' });
    await panel.openWithResults();

    await panel.card(PORTO.title).getByRole('button', { name: `${PORTO.title} ausblenden` }).click();
    await expect(panel.card(PORTO.title)).toBeHidden();

    await panel.close();
    await app.mainNav().getByRole('link', { name: 'Ziele entdecken' }).click();
    await expect(page).toHaveURL(/\/destinations$/);
    await panel.open();
    await expect(panel.card(lissabon.title)).toBeVisible();
    await expect(panel.card(PORTO.title)).toBeHidden();
  });

  test('bricht eine laufende Anfrage ab und behält den Wunsch', async ({ goto, panel, user: _user }) => {
    await goto('/wishlist', { waitUntil: 'hydration' });
    await panel.open();
    const wish = panel.dialog().getByLabel(/Was wünschst du dir/);
    await wish.fill('Stadt am Fluss');
    panel.holdOnce();
    await panel.submit();
    await expect(panel.dialog().getByRole('status')).toContainText('Suche passende Ziele');

    await panel.dialog().getByRole('button', { name: 'Abbrechen' }).click();

    await expect(wish).toHaveValue('Stadt am Fluss');
  });

  test('zeigt einen Fehler und versucht es erneut', async ({ goto, panel, user: _user }) => {
    await goto('/wishlist', { waitUntil: 'hydration' });
    await panel.open();
    panel.replyOnce(502, { code: 'PROVIDER_FAILED', message: 'Gerade nicht verfügbar.' });
    await panel.submit();

    const alert = panel.dialog().getByRole('alert');
    await expect(alert).toContainText('Gerade nicht verfügbar.');

    await alert.getByRole('button', { name: 'Erneut versuchen' }).click();
    await expect(panel.card(lissabon.title)).toBeVisible();
  });

  test('verweist beim Tageslimit auf den Katalog', async ({ page, goto, panel, user: _user }) => {
    await goto('/wishlist', { waitUntil: 'hydration' });
    await panel.open();
    panel.replyOnce(429, { code: 'LIMIT', message: 'Tageslimit erreicht.' });
    await panel.submit();

    await expect(panel.dialog().getByRole('heading', { name: 'Tageslimit erreicht' })).toBeVisible();
    await panel.dialog().getByRole('link', { name: 'Zum Katalog' }).click();
    await expect(page).toHaveURL(/\/destinations$/);
    await expect(panel.dialog()).toBeHidden();
  });

  test('zeigt in der Entwickleransicht, woher die Antwort kommt', async ({ goto, panel, user: _user }) => {
    await goto('/wishlist', { waitUntil: 'hydration' });
    await panel.openWithResults();
    await expect(panel.devViewTab('Übersicht')).toBeHidden();

    await panel.devViewToggle().click();
    await expect(panel.dialog().getByRole('radio', { name: 'mock' })).toBeChecked();
    // Ohne Modell und Schlüssel ist das Sprachmodell gesperrt
    await expect(panel.dialog().getByRole('radio', { name: 'llm' })).toBeDisabled();
    await panel.devViewTab('Prompt').click();
    await expect(panel.dialog().getByRole('tabpanel')).toContainText('Feste Testantwort');
    await panel.devViewTab('Rohantwort').click();
    await expect(panel.dialog().getByRole('tabpanel')).toContainText('"provider": "mock"');

    // Nach jedem Öffnen wieder eingeklappt
    await panel.close();
    await panel.open();
    await expect(panel.devViewToggle()).toBeVisible();
    await expect(panel.devViewTab('Übersicht')).toBeHidden();
  });

  test('rechnet mit dem Provider „rules“ ganz ohne KI', async ({ goto, panel, user: _user }) => {
    await goto('/wishlist', { waitUntil: 'hydration' });
    await panel.open();
    await panel.devViewToggle().click();
    await panel.selectProvider('rules');
    await panel.submit();

    await expect(panel.group('Aus dem Katalog').getByRole('article')).not.toHaveCount(0);
    await expect(panel.group('Neue Ziele')).toBeHidden();
    await panel.devViewTab('Berechnung').click();
    await expect(panel.dialog().getByRole('region', { name: 'Punkte je Ziel' })).toBeVisible();
  });

  test('führt ohne Anmeldung zum Login und danach zurück', async ({
    page,
    app,
    goto,
    panel,
    newUser,
  }) => {
    // Registrieren meldet auch an, für diesen Test wieder abmelden
    await registerUser(page.request, newUser);
    await page.context().clearCookies();
    await goto('/destinations?season=Sommer', { waitUntil: 'hydration' });
    await panel.openButton().click();
    await expect(page).toHaveURL(/\/login\?redirect=/);

    await app.login(newUser.email, newUser.password);
    await expect(page).toHaveURL(/\/destinations\?season=Sommer$/);
    await panel.open();
  });

  test('lehnt Anfragen an die API ohne Anmeldung ab', async ({ page }) => {
    const response = await page.request.post('/api/suggestions', { data: { provider: 'mock' } });
    expect(response.status()).toBe(401);
  });
});
