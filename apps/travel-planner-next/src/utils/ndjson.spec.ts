// @vitest-environment node
/**
 * Tests für das Lesen des Antwort-Streams.
 *
 * @workshop next
 * @exercise next/24.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

/* Imports */
import { readEvents } from './ndjson';

/* Functions */

/** Stream aus einzelnen Byte-Stücken, wie sie über das Netzwerk ankommen. */
function streamOf(bytes: Uint8Array<ArrayBuffer>, chunkSize: number) {
  return new ReadableStream<Uint8Array<ArrayBuffer>>({
    start(controller) {
      for (let i = 0; i < bytes.length; i += chunkSize) {
        controller.enqueue(bytes.slice(i, i + chunkSize));
      }
      controller.close();
    },
  });
}

describe('readEvents', () => {
  it('setzt geteilte Zeilen und Umlaute richtig zusammen', async () => {
    const lines = [
      { type: 'diagnostics', diagnostics: { provider: 'mock' } },
      { type: 'error', message: 'Vorschläge nicht verfügbar', diagnostics: {} },
    ];
    const text = lines.map((line) => `${JSON.stringify(line)}\n`).join('');
    const bytes = new TextEncoder().encode(text);

    for (const chunkSize of [1, 7, bytes.length]) {
      const events = [];
      for await (const event of readEvents(streamOf(bytes, chunkSize))) events.push(event);
      expect(events).toEqual(lines);
    }
  });
});
