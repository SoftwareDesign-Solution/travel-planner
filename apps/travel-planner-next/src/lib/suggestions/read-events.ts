/**
 * Liest den Antwort-Stream der KI-Vorschläge im Browser (Gegenstück zu `ndjson-stream.ts`).
 */

/* Imports */
import { type SuggestEvent, suggestEventSchema } from '@/schemas/suggestion.schema';

/* Functions */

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
