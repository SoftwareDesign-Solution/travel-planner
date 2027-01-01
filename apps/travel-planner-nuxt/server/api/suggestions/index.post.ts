/**
 * POST /api/suggestions – KI-Vorschläge für die eigene Wishlist als Stream.
 *
 * @remarks
 * Antwort als NDJSON, eine JSON-Zeile je Ereignis (`suggestEventSchema`).
 *
 * Statuscodes: 400 ungültige Anfrage oder Auswahl, 401 ohne Anmeldung, 429 Tageslimit
 * erreicht, 502 Provider fehlgeschlagen. Der Status geht mit der ersten Zeile raus und
 * lässt sich danach nicht mehr ändern. Deshalb wartet die Route auf das erste Ergebnis:
 * Scheitert der Provider vorher, gibt es noch 502, später nur das Ereignis `error`.
 *
 * Fehler gibt die Route als `SuggestError` zurück, statt `createError` zu werfen: So ist
 * der Vertrag derselbe wie in Next.js, samt Diagnosedaten für die Entwickleransicht.
 *
 * @workshop nuxt
 * @exercise nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

/* Imports */
import { defineHandler, readBody, setResponseStatus } from 'nuxt/server';

import type { SuggestError, SuggestEvent } from '#shared/schemas/suggestion.schema';

import { suggestRequestSchema } from '#shared/schemas/suggestion.schema';
import { toNdjsonStream } from '#shared/utils/ndjson';

import { resolveSelection } from '../../ai/providers';
import { runSuggestions } from '../../ai/run-suggestions';
import {
  completeRequest,
  getRemainingRequests,
  releaseRequest,
  reserveRequest,
} from '../../services/suggestion-request.service';
import { getSuggestData } from '../../services/suggestion.service';
import { findDestinationImage } from '../../services/wikimedia.service';

/* Functions */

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
export default defineHandler(async (event) => {
  /** Setzt den Statuscode und liefert den Fehler als Antwort. */
  const fail = (status: number, error: SuggestError): SuggestError => {
    setResponseStatus(event, status);
    return error;
  };

  // `getUserSession` statt `requireUserSession`: Dessen 401 hat ein anderes Format
  const { user } = await getUserSession(event);
  if (!user) return fail(401, { code: 'UNAUTHORIZED', message: 'Bitte melde dich an.' });

  const parsed = suggestRequestSchema.safeParse(await readBody(event).catch(() => null));
  if (!parsed.success) {
    // Nur zum Wunsch gibt es eine eigene Meldung, alles andere setzt das Panel selbst
    const wishIssue = parsed.error.issues.find((issue) => issue.path[0] === 'wish');
    return fail(400, {
      code: 'INVALID_REQUEST',
      message: wishIssue?.message ?? 'Die Anfrage ist ungültig.',
    });
  }

  const selection = resolveSelection(parsed.data);
  if ('error' in selection) {
    return fail(400, { code: 'INVALID_SELECTION', message: selection.error });
  }
  const { provider, mode } = selection;

  // Nur Anfragen an das Sprachmodell zählen; eintragen, bevor Kosten entstehen
  const isLimited = provider.name === 'llm';
  const reserved = isLimited
    ? await reserveRequest(user.id, { provider: provider.name, mode })
    : null;
  if (isLimited && !reserved) {
    return fail(429, {
      code: 'LIMIT',
      message: 'Dein Tageslimit für KI-Vorschläge ist erreicht.',
      diagnostics: { provider: provider.name, mode, remainingToday: 0 },
    });
  }

  // „Abbrechen“ im Panel schließt die Verbindung. Das Signal der Anfrage bricht dann ab,
  // aber nur, solange die Antwort noch nicht vollständig gesendet ist.
  const { signal } = event.req;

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
      return fail(502, {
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

    event.res.headers.set('Content-Type', 'application/x-ndjson; charset=utf-8');
    // `no-transform`: nicht komprimieren, sonst sammelt der Server die Zeilen erst
    event.res.headers.set('Cache-Control', 'no-store, no-transform');
    return toNdjsonStream(reserved ? withCompletion(allEvents, reserved.id) : allEvents);
  } catch (error) {
    // Datenbank nicht erreichbar o. Ä.: Anfrage nicht anrechnen, Fehler weiterreichen (500)
    if (reserved) await releaseRequest(reserved.id);
    throw error;
  }
});
