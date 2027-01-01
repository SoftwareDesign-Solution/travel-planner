/**
 * Antwort-Stream mit einer JSON-Zeile je Ereignis (NDJSON): auf dem Server schreiben
 * ({@link toNdjsonStream}), im Browser lesen ({@link readEvents}).
 *
 * @remarks
 * Einfacher als Server-Sent Events: `fetch` kann den Stream lesen, auch bei `POST`,
 * und jede Zeile ist für sich gültiges JSON. Nur Web-Standards, daher in Next.js und
 * Nuxt fast gleich. Liegt in `shared/`, weil Server und Browser je eine Hälfte brauchen.
 *
 * @workshop nuxt
 * @exercise nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

/* Imports */
import { type SuggestEvent, suggestEventSchema } from '../schemas/suggestion.schema';

/* Functions */

/**
 * Macht aus Ereignissen einen Stream, den die Server-Route zurückgibt.
 *
 * @remarks
 * `pull` holt das nächste Ereignis erst, wenn das vorige abgeholt ist. Anders als in
 * Next.js gibt es kein `cancel`: h3 meldet eine geschlossene Verbindung nicht an den
 * Stream, darum kümmert sich die Route (`server/api/suggestions/index.post.ts`).
 *
 * @param events - Ereignisse, z. B. aus `runSuggestions`
 * @returns Stream mit einer Zeile je Ereignis
 */
export function toNdjsonStream(events: AsyncIterator<unknown>): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  return new ReadableStream({
    async pull(controller) {
      const { value, done } = await events.next();
      if (done) controller.close();
      else controller.enqueue(encoder.encode(`${JSON.stringify(value)}\n`));
    },
  });
}

/**
 * Zerlegt den Stream in Ereignisse.
 *
 * @remarks
 * Das Netzwerk liefert beliebige Stücke: mehrere Zeilen auf einmal oder nur eine
 * halbe. Deshalb wird gesammelt, bis eine Zeile vollständig ist. `TextDecoderStream`
 * setzt auch Umlaute richtig zusammen, die zwischen zwei Stücken geteilt sind.
 *
 * @param body - `response.body` von `POST /api/suggestions`
 * @returns Geprüfte Ereignisse in der Reihenfolge des Servers
 */
export async function* readEvents(
  body: ReadableStream<Uint8Array<ArrayBuffer>>,
): AsyncGenerator<SuggestEvent, void, undefined> {
  const reader = body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = '';

  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;

    buffer += value;
    const lines = buffer.split('\n');
    // Hinter dem letzten Zeilenumbruch steht der Anfang der nächsten Zeile
    buffer = lines.pop() ?? '';
    for (const line of lines) yield suggestEventSchema.parse(JSON.parse(line));
  }
}
