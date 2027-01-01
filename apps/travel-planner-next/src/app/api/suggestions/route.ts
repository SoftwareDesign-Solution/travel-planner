/**
 * Route Handler `/api/suggestions` – KI-Vorschläge für die eigene Wishlist.
 *
 * @remarks
 * - `GET`: was das Panel beim Öffnen braucht (Provider, Restlimit, Zeitraum, Typen).
 * - `POST`: Vorschläge als Stream, eine JSON-Zeile je Ereignis (`suggestEventSchema`).
 *
 * Route Handler statt Server Action wie beim Rest der App: Eine Server Action lässt
 * sich im Browser nicht abbrechen, kennt keine Statuscodes, und Next.js führt sie
 * nacheinander aus – ein laufender Stream würde „+ Zur Wishlist“ blockieren.
 *
 * Statuscodes: 400 ungültige Anfrage oder Auswahl, 401 ohne Anmeldung, 429 Tageslimit
 * erreicht, 502 Provider fehlgeschlagen. Der Status geht mit der ersten Zeile raus und
 * lässt sich danach nicht mehr ändern. Deshalb wartet `POST` auf das erste Ergebnis:
 * Scheitert der Provider vorher, gibt es noch 502, später nur das Ereignis `error`.
 *
 * `verifySession` passt hier nicht, es leitet zum Login um. Eine API antwortet mit 401.
 *
 * @workshop next
 * @exercise next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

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
