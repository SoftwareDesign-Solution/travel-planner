- [23. KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen](#23-ki-vorschläge-im-travel-planner-ergänzen-und-in-die-wishlist-übernehmen)
  - [23.1 Panel einbinden](#231-panel-einbinden)
  - [23.2 Endpunkt mit Streaming erstellen](#232-endpunkt-mit-streaming-erstellen)
  - [23.3 Sprachmodell anbinden](#233-sprachmodell-anbinden)
  - [23.4 Vorschläge in die Wishlist übernehmen](#234-vorschläge-in-die-wishlist-übernehmen)

Bearbeitungszeit: 90 Minuten

The solution branch for the whole lab is `solution-23-ki-vorschlaege-im-travel-planner-ergaenzen-und-in-die-wishlist-uebernehmen`

# 23. KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen

In dieser Aufgabe schlägt ein Seitenpanel neue Reiseziele vor. Sie bauen den Endpunkt, der die Vorschläge nach und nach sendet, binden ein Sprachmodell an und übernehmen Vorschläge in die Wishlist.

**Ausgangslage**

- Die Pakete `ai`, `@ai-sdk/google`, `@ai-sdk/openai` und `react-day-picker` sind installiert.
- Der Lab-Ordner enthält unter `files` die Oberfläche, die Regeln und Prüfungen für Vorschläge sowie die Bildsuche. Viele Dateien ersetzen vorhandene. Arbeiten Sie deshalb auf dem Stand der Musterlösung von Aufgabe 21.
- Es gibt drei Quellen für Vorschläge: `mock` liefert feste Testdaten, `rules` rechnet mit Regeln, `llm` fragt ein Sprachmodell. Nur `llm` braucht einen API-Schlüssel und kostet Geld.

## 23.1 Panel einbinden

1. Committen Sie Ihre Arbeit und wechseln Sie auf einen neuen Branch:

   ```bash
   git switch -c ki-vorschlaege origin/solution-21-filterung-der-wishlist-mit-einem-ki-agenten-auf-den-server-verlagern
   ```

2. Kopieren Sie den Inhalt von `files` in Ihr Projekt.
3. Neu sind die Tabelle `suggestion_requests` und zwei Spalten in `users` für den Reisezeitraum. Erstellen Sie die Migration und führen Sie sie aus:

   ```bash
   pnpm db:generate --name suggestions
   pnpm db:migrate
   ```

4. Ergänzen Sie die `.env`:

   ```bash
   # Wer die Vorschläge macht: mock (feste Testdaten), rules (Regeln ohne KI) oder llm (Sprachmodell)
   AI_PROVIDER=mock
   # Pause vor jedem Treffer von mock in Millisekunden
   AI_MOCK_DELAY_MS=800
   ```

5. Ersetzen Sie im `AppHeader` den Button „KI-Vorschläge“ durch den `SuggestionsButton`. Er bekommt die Props `isAuthenticated` und `key`. Der `key` hängt vom Benutzer ab.
6. Zeigen Sie auf der Wishlist-Seite über den Filtern die `WishlistSummary` an. Den Zeitraum liefert `getTravelPeriod(userId)`.

**Akzeptanzkriterien**

- [ ] Unter „Meine Wishlist“ können Sie einen Reisezeitraum wählen. Er bleibt nach dem Neuladen erhalten.
- [ ] „✦ KI-Vorschläge“ öffnet das Panel. Es meldet noch einen Fehler, weil der Endpunkt fehlt.
- [ ] `pnpm typecheck` meldet keine Fehler.

**Hinweise**

- Sehen Sie sich die erzeugte Migration an, bevor Sie sie ausführen. Sie darf keine Spalte löschen.
- Ändert sich der `key`, beginnt React die Komponente neu. Ohne ihn sähe nach dem Abmelden der nächste Benutzer die alten Vorschläge.
- Der Code zum Lesen des Streams steht in `useSuggestions.ts`. Sie brauchen ihn nicht zu ändern.

<details>
<summary>Show solution</summary>
<p>

**/src/components/AppHeader.tsx**

```diff
 import { getCurrentUser } from '@/lib/session';
 
+import { SuggestionsButton } from './suggestions/SuggestionsButton';
 import { NavLink } from './ui/NavLink';
 import { UserMenu } from './UserMenu';
…
         {/* `flex-wrap`: Ohne Anmeldung stehen hier mehrere Buttons, zu breit für kleine Handys */}
         <div className="flex flex-wrap items-center gap-2.5">
-          <button type="button" className="btn-ghost cursor-pointer">
-            <span aria-hidden="true">✦ </span>KI-Vorschläge
-          </button>
+          {/* `key`: Beim An- und Abmelden neu beginnen, sonst blieben die Vorschläge des vorigen Benutzers erhalten */}
+          <SuggestionsButton key={user?.id ?? 'guest'} isAuthenticated={user !== null} />
           {user ? (
             <>
```

**/src/app/(main)/(protected)/wishlist/page.tsx** (der Link zur Detailseite folgt in 23.4)

```diff
 import { UrlDestinationFilters } from '@/components/UrlDestinationFilters';
 import { WishlistEntryActions } from '@/components/wishlist/WishlistEntryActions';
+import { WishlistSummary } from '@/components/wishlist/WishlistSummary';
 import { verifySession } from '@/lib/session';
 import { SORT_FIELD_LABELS } from '@/schemas/destination-filter.schema';
 import { toWishlistFormInput } from '@/schemas/wishlist.schema';
+import { getTravelPeriod } from '@/services/travel-period.service';
 import { getTrips } from '@/services/trip.service';
 import { getWishlistOverview, getWishlistPage } from '@/services/wishlist.service';
…
   const filter = parseFilterParams(params);
   const { page, pageSize } = parsePagination(params);
-  const [{ items, total }, { entryCount, availableTags }, trips] = await Promise.all([
+  const [{ items, total }, { entryCount, availableTags }, trips, period] = await Promise.all([
     getWishlistPage(userId, filter, { page, pageSize }),
     // Anzahl und Tags aus allen Einträgen, damit gewählte Tags beim Filtern nicht verschwinden
     getWishlistOverview(userId),
     getTrips(userId),
+    getTravelPeriod(userId),
   ]);
 
…
         </p>
       </header>
+
+      <WishlistSummary period={period} entryCount={entryCount} today={today} />
 
       {entryCount === 0 ? (
```

</p>
</details>

## 23.2 Endpunkt mit Streaming erstellen

Erstellen Sie `src/app/api/suggestions/route.ts`.

1. `GET` liefert, was das Panel zu Beginn braucht: das Ergebnis von `getSuggestInfo(userId)`.
2. `POST` startet eine Anfrage. Prüfen Sie der Reihe nach:

   | Prüfung | Funktion | Status bei Fehler |
   | --- | --- | --- |
   | Angemeldet? | `getCurrentUser` | 401, `UNAUTHORIZED` (auch bei `GET`) |
   | Eingabe gültig? | `suggestRequestSchema` | 400, `INVALID_REQUEST` |
   | Quelle verfügbar? | `resolveSelection` | 400, `INVALID_SELECTION` |
   | Tageslimit frei? Nur bei `llm` | `reserveRequest` | 429, `LIMIT` |

3. Laden Sie danach mit `getSuggestData` Katalog und Wishlist und starten Sie `runSuggestions`. Die Funktion liefert Ereignisse nacheinander.
4. Senden Sie die Ereignisse mit `toNdjsonStream` als `application/x-ndjson`, eine Zeile je Ereignis.
5. Warten Sie vor der Antwort auf das erste Ergebnis. Scheitert der Anbieter schon vorher, antworten Sie mit Status 502 und `PROVIDER_FAILED`.
6. Bricht der Benutzer ab, muss auch die Anfrage an das Sprachmodell enden.
7. Geht bei `llm` etwas schief, geben Sie die reservierte Anfrage mit `releaseRequest` zurück. Ist die Antwort vollständig, tragen Sie die Dauer mit `completeRequest` ein.

**Akzeptanzkriterien**

- [ ] Das Panel zeigt zwei Treffer aus dem Katalog und danach den neuen Vorschlag „Porto“. Mit `AI_MOCK_DELAY_MS=800` erscheinen sie einzeln.
- [ ] „Abbrechen“ beendet die Anfrage. Im Netzwerk-Tab steht sie als abgebrochen.
- [ ] `http://localhost:3000/api/suggestions` liefert ohne Anmeldung den Status 401.
- [ ] Ein Wunsch mit mehr als 300 Zeichen ergibt den Status 400.
- [ ] Mit `AI_PROVIDER=rules` richten sich die Vorschläge nach Wishlist und Reisezeitraum.

**Hinweise**

- Warum ein Endpunkt und keine Server Action? Der Browser kann eine Anfrage mit `fetch` abbrechen und die Antwort zeilenweise lesen.
- Der Status steht am Anfang der Antwort. Fehler nach dem ersten Ergebnis lassen sich nur noch als Ereignis im Stream melden.
- `AbortSignal.any([…])` verbindet mehrere Signale: das der Anfrage und ein eigenes für den Stream.
- Setzen Sie `Cache-Control: no-store, no-transform`. Sonst sammelt ein Server dazwischen die Zeilen möglicherweise und sendet sie auf einmal.
- Reservieren Sie die Anfrage, **bevor** Sie das Sprachmodell aufrufen. Zwei gleichzeitige Klicks könnten das Limit sonst überschreiten.
- Dokumentation: [Streaming in Route Handlers](https://nextjs.org/docs/app/api-reference/file-conventions/route#streaming), [AbortSignal.any](https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal/any_static)

<details>
<summary>Show solution</summary>
<p>

**/src/app/api/suggestions/route.ts**

```ts
/* Imports */
import type { SuggestError, SuggestEvent } from '@/schemas/suggestion.schema';

import { resolveSelection } from '@/lib/ai/providers';
import { runSuggestions } from '@/lib/ai/run-suggestions';
import { getCurrentUser } from '@/lib/session';
import { suggestRequestSchema } from '@/schemas/suggestion.schema';
import {
  completeRequest,
  getRemainingRequests,
  releaseRequest,
  reserveRequest,
} from '@/services/suggestion-request.service';
import { getSuggestData, getSuggestInfo } from '@/services/suggestion.service';
import { findDestinationImage } from '@/services/wikimedia.service';
import { toNdjsonStream } from '@/utils/ndjson';

/* Functions */

/** Fehlerantwort als JSON. */
function errorResponse(status: number, error: SuggestError): Response {
  return Response.json(error, { status });
}

/** Antwort ohne gültige Sitzung. */
function unauthorized(): Response {
  return errorResponse(401, { code: 'UNAUTHORIZED', message: 'Bitte melde dich an.' });
}

/**
 * Liest Ereignisse, bis das erste Ergebnis feststeht (alles außer Diagnosedaten).
 *
 * @returns Gelesene Ereignisse; leer oder nur Diagnosedaten, wenn abgebrochen wurde
 */
async function readUntilFirstResult(events: AsyncIterator<SuggestEvent>): Promise<SuggestEvent[]> {
  const read: SuggestEvent[] = [];
  for (;;) {
    const { value, done } = await events.next();
    if (done) return read;
    read.push(value);
    if (value.type !== 'diagnostics') return read;
  }
}

/** Trägt die Dauer ein, sobald die Antwort vollständig ist, und reicht alles weiter. */
async function* withCompletion(
  events: AsyncIterable<SuggestEvent>,
  requestId: number,
): AsyncGenerator<SuggestEvent> {
  for await (const event of events) {
    if (event.type === 'done') await completeRequest(requestId, event.response.durationMs);
    yield event;
  }
}

/* Handler */

/** Liefert, was das Panel vor der ersten Anfrage braucht. */
export async function GET(): Promise<Response> {
  const user = await getCurrentUser();
  if (!user) return unauthorized();
  return Response.json(await getSuggestInfo(user.id));
}

/** Startet eine Anfrage und streamt die Vorschläge. */
export async function POST(request: Request): Promise<Response> {
  const user = await getCurrentUser();
  if (!user) return unauthorized();

  const parsed = suggestRequestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    // Nur zum Wunsch gibt es eine eigene Meldung, alles andere setzt das Panel selbst
    const wishIssue = parsed.error.issues.find((issue) => issue.path[0] === 'wish');
    return errorResponse(400, {
      code: 'INVALID_REQUEST',
      message: wishIssue?.message ?? 'Die Anfrage ist ungültig.',
    });
  }

  const selection = resolveSelection(parsed.data);
  if ('error' in selection) {
    return errorResponse(400, { code: 'INVALID_SELECTION', message: selection.error });
  }
  const { provider, mode } = selection;

  // Nur Anfragen an das Sprachmodell zählen; eintragen, bevor Kosten entstehen
  const isLimited = provider.name === 'llm';
  const reserved = isLimited
    ? await reserveRequest(user.id, { provider: provider.name, mode })
    : null;
  if (isLimited && !reserved) {
    return errorResponse(429, {
      code: 'LIMIT',
      message: 'Dein Tageslimit für KI-Vorschläge ist erreicht.',
      diagnostics: { provider: provider.name, mode, remainingToday: 0 },
    });
  }

  // Abbrechen über die Anfrage selbst oder, sobald gestreamt wird, über den Stream
  const abortController = new AbortController();
  const signal = AbortSignal.any([request.signal, abortController.signal]);

  try {
    const [data, remainingToday] = await Promise.all([
      getSuggestData(user.id),
      reserved?.remainingToday ?? getRemainingRequests(user.id),
    ]);
    const { wish, exclude } = parsed.data;
    const events = runSuggestions(
      provider,
      { ...data, mode, wish, exclude },
      { remainingToday, signal, findImage: findDestinationImage },
    );

    const firstEvents = await readUntilFirstResult(events);
    const lastEvent = firstEvents.at(-1);
    if (lastEvent?.type === 'error') {
      if (reserved) await releaseRequest(reserved.id);
      return errorResponse(502, {
        code: 'PROVIDER_FAILED',
        message: lastEvent.message,
        diagnostics: {
          ...lastEvent.diagnostics,
          // Die Anfrage zählt nicht, also wieder dazurechnen
          remainingToday: remainingToday + (reserved ? 1 : 0),
        },
      });
    }

    // Die schon gelesenen Ereignisse zuerst, danach die übrigen
    const allEvents = (async function* () {
      yield* firstEvents;
      yield* events;
    })();

    return new Response(
      toNdjsonStream(reserved ? withCompletion(allEvents, reserved.id) : allEvents, () =>
        abortController.abort(),
      ),
      {
        headers: {
          'Content-Type': 'application/x-ndjson; charset=utf-8',
          // `no-transform`: nicht komprimieren, sonst sammelt der Server die Zeilen erst
          'Cache-Control': 'no-store, no-transform',
        },
      },
    );
  } catch (error) {
    // Datenbank nicht erreichbar o. Ä.: Anfrage nicht anrechnen, Fehler weiterreichen (500)
    if (reserved) await releaseRequest(reserved.id);
    throw error;
  }
}
```

</p>
</details>

## 23.3 Sprachmodell anbinden

Für diesen Teil brauchen Sie einen API-Schlüssel von Google oder OpenAI. Ohne Schlüssel lesen Sie die Lösung und machen mit 23.4 weiter.

1. Ergänzen Sie die `.env` und tragen Sie Ihren Schlüssel ein:

   ```bash
   AI_PROVIDER=llm
   # Anbieter: google oder openai
   AI_VENDOR=google
   AI_MODEL=gemini-3.5-flash-lite
   # Nur der Schlüssel des gewählten Anbieters
   GOOGLE_GENERATIVE_AI_API_KEY=
   OPENAI_API_KEY=
   # Neue Ziele vorher im Web recherchieren
   AI_WEB_SEARCH=true
   # Anfragen an das Sprachmodell pro Person und Tag
   AI_DAILY_LIMIT=5
   ```

2. Öffnen Sie `src/lib/ai/llm/output-schema.ts`. Es beschreibt mit Zod, welche Antwort das Modell geben soll. Ein zweites Schema prüft die Antwort danach.
3. Ergänzen Sie in `src/lib/ai/providers/llm.ts` die beiden Stellen mit `TODO`:
   - `generateText` recherchiert mit der Websuche. Text, Quellen und Verbrauch gehen in die Diagnosedaten.
   - `streamText` mit `Output.object` liefert die Vorschläge. Senden Sie jeden Eintrag, sobald er vollständig ist.
4. Behandeln Sie auch diese Fälle: Fehler des Anbieters, Abbruch, leere Antwort und eine Antwort, die am Token-Limit abgeschnitten wurde.

**Akzeptanzkriterien**

- [ ] Mit einem Wunsch wie „ruhig und am Meer“ erscheinen neue Ziele, die dazu passen.
- [ ] Die Entwickleransicht im Panel zeigt Modell, Prompt und Verbrauch.
- [ ] Mit einem falschen Schlüssel zeigt das Panel eine verständliche Meldung. Im Terminal steht der Grund, der Schlüssel steht nirgends.
- [ ] Das Restlimit sinkt nach jeder erfolgreichen Anfrage um eins, nach einer fehlgeschlagenen nicht.

**Hinweise**

- Im AI SDK 7 heißt der Parameter für die Rolle des Modells `instructions`. Ältere Beispiele verwenden `system`.
- `streamText` wirft keinen Fehler. Merken Sie sich den Fehler aus `onError` und werfen Sie ihn nach dem Stream selbst.
- `partialOutputStream` liefert unvollständige Zwischenstände. `createItemReader` gibt nur fertige Einträge zurück.
- Auch eine Antwort in der richtigen Form kann falsch sein. Deshalb prüft `check-suggestion.ts` jeden Eintrag gegen Katalog und Wishlist.
- An das Modell gehen Tags und Titel aus der Wishlist, aber kein Name und keine E-Mail.
- Beginnen Sie Schlüssel nie mit `NEXT_PUBLIC_`. Sonst landen sie im Browser.
- Dokumentation: [Text erzeugen](https://ai-sdk.dev/docs/ai-sdk-core/generating-text), [Strukturierte Daten](https://ai-sdk.dev/docs/ai-sdk-core/generating-structured-data)

<details>
<summary>Show solution</summary>
<p>

**/src/lib/ai/providers/llm.ts** (Imports)

```ts
import {
  APICallError,
  generateText,
  type LanguageModelUsage,
  NoOutputGeneratedError,
  Output,
  RetryError,
  streamText,
} from 'ai';

import { createItemReader, type PartialOutput } from '../llm/complete-items';
import { buildResearchPrompt, buildSuggestPrompt } from '../llm/prompt';
```

Außerdem importieren Sie `getOutputSchema` aus `../llm/output-schema` und ändern `const research` in `let research`.

**/src/lib/ai/providers/llm.ts** (ersetzt den Block mit `TODO`)

```ts
try {
  if (webSearch) {
    const researchPrompt = buildResearchPrompt(context);
    const result = await generateText({
      ...callOptions,
      ...webSearch,
      instructions: researchPrompt.system,
      prompt: researchPrompt.prompt,
    });
    const sources = toSources(result.sources);
    research = result.text || null;
    usage.push(toUsage('Web-Recherche', result.usage));
    yield {
      type: 'diagnostics',
      diagnostics: {
        // Ohne Quellen hat das Modell nicht gesucht, sondern aus dem Gedächtnis geantwortet
        evidence: sources.length > 0 ? 'llm+web' : 'llm',
        research,
        sources,
        usage: [...usage],
        ...describePrompt(),
      },
    };
  }

  // `streamText` wirft nicht, sondern meldet Fehler hier; ohne `onError` landen sie im Log
  let streamError: unknown;
  const result = streamText({
    ...callOptions,
    instructions: system,
    prompt: [
      user,
      `Katalog: ${catalogExcerpt}`,
      ...(research ? [`Recherche:\n${research}`] : []),
    ].join('\n\n'),
    output: Output.object({ schema: getOutputSchema(mode), name: OUTPUT_SCHEMA_NAME }),
    onError: ({ error }) => {
      streamError = error;
    },
  });

  const readItems = createItemReader();
  let output: PartialOutput | null = null;
  for await (const partial of result.partialOutputStream) {
    output = partial as PartialOutput;
    yield* toEvents(readItems(output));
  }
  if (streamError) throw streamError;
  // Ein abgebrochener Stream endet ohne Fehler
  callOptions.abortSignal.throwIfAborted();
  if (!output) throw new NoOutputGeneratedError({ message: 'Antwort ohne Inhalt' });

  // Am Token-Limit abgeschnitten: Der letzte Eintrag ist unvollständig und entfällt
  const isComplete = (await result.finishReason) !== 'length';
  if (isComplete) yield* toEvents(readItems(output, true));

  usage.push(toUsage('Vorschläge', await result.usage));
  yield { type: 'diagnostics', diagnostics: { usage: [...usage] } };
} catch (error) {
  throw toSafeError(error, vendor);
}
```

</p>
</details>

## 23.4 Vorschläge in die Wishlist übernehmen

Treffer aus dem Katalog lassen sich schon merken. Für neue Ziele öffnet sich der Dialog „Ziel hinzufügen“ mit den Angaben der KI. Speichern kann er noch nicht.

1. Vervollständigen Sie in `wishlist.actions.ts` die Server Action `createSuggestedWishlistEntry`:
   - Prüfen Sie Benutzer und Formular wie in `createWishlistEntry`.
   - Prüfen Sie auch `extras` mit `suggestionExtrasSchema`. Sind sie ungültig, speichern Sie den Eintrag ohne sie.
   - Ergänzen Sie die Höhepunkte mit `addHighlightImages` um Fotos.
2. Verlinken Sie auf der Wishlist-Seite alle Einträge mit `slug`, nicht mehr nur Kopien aus dem Katalog.

**Akzeptanzkriterien**

- [ ] Sie können „Porto“ prüfen, ändern und speichern. Das Panel bleibt dabei offen.
- [ ] Der Eintrag erscheint in der Wishlist. Der Link führt zu `/destinations/porto-pt` mit dem Hinweis „Angaben der KI, Schätzungen ohne Gewähr“.
- [ ] Mit einem zweiten Konto liefert `/destinations/porto-pt` die Seite „Reiseziel nicht gefunden“.
- [ ] Der Katalog enthält weiterhin genau zwölf Reiseziele.
- [ ] `pnpm typecheck` und `pnpm build` laufen ohne Fehler durch.

**Hinweise**

- `extras` kommt aus dem Browser zurück. Dass die Werte ursprünglich von Ihrem Server stammen, macht sie nicht vertrauenswürdig.
- „Preis unbekannt“ heißt: Der Benutzer muss vor dem Speichern einen Preis eintragen. So entscheidet immer ein Mensch, was in der Wishlist steht.
- Die Fotos kommen von Wikimedia Commons. Findet die Suche keines, bleibt der Platz leer.

<details>
<summary>Show solution</summary>
<p>

**/src/actions/wishlist.actions.ts** (Ausschnitt)

```ts
/**
 * Speichert ein Ziel aus den KI-Vorschlägen samt Zusatzinformationen.
 *
 * @param extras - Slug und Zusatzinformationen des Vorschlags (per `bind` gebunden)
 * @param _previous - Vorheriger Zustand (von `useActionState`, hier nicht gebraucht)
 * @param input - Rohwerte des Formulars (Tags noch als Text)
 * @returns Erfolg oder Fehler für das Formular
 */
export async function createSuggestedWishlistEntry(
  extras: SuggestionExtras,
  _previous: WishlistFormState,
  input: WishlistFormInput,
): Promise<WishlistFormState> {
  const { userId } = await verifySession('/wishlist');

  const parsed = wishlistFormSchema.safeParse(input);
  if (!parsed.success) {
    return { fieldErrors: toFieldErrors(z.flattenError(parsed.error).fieldErrors) };
  }

  try {
    const { slug, details } = suggestionExtrasSchema.safeParse(extras).data ?? {};
    await createOwnWishlistEntry(
      parsed.data,
      userId,
      slug && details
        ? { slug, details: await addHighlightImages(details, parsed.data.title) }
        : undefined,
    );
  } catch (error) {
    console.error(error);
    return { error: 'Der Eintrag konnte nicht gespeichert werden. Bitte versuche es erneut.' };
  }

  updateTag(`wishlist:${userId}`);
  return { success: true };
}
```

**/src/app/(main)/(protected)/wishlist/page.tsx** (Ausschnitt)

```diff
-                  // Nur Kopien aus dem Katalog haben eine Detailseite
-                  getHref={(entry) =>
-                    entry.destinationId ? `/destinations/${entry.slug}` : undefined
-                  }
+                  // Auch Ziele der KI haben einen Slug; selbst angelegte bleiben ohne Link
+                  getHref={(entry) => (entry.slug ? `/destinations/${entry.slug}` : undefined)}
```

</p>
</details>

## Lösung vergleichen

Zeigt alle Änderungen dieser Aufgabe:

```bash
git diff origin/solution-21-filterung-der-wishlist-mit-einem-ki-agenten-auf-den-server-verlagern origin/solution-23-ki-vorschlaege-im-travel-planner-ergaenzen-und-in-die-wishlist-uebernehmen
```
