/**
 * Antwort-Stream mit einer JSON-Zeile je Ereignis (NDJSON).
 *
 * @remarks
 * Einfacher als Server-Sent Events: `fetch` kann den Stream lesen, auch bei `POST`,
 * und jede Zeile ist für sich gültiges JSON. Nur Web-Standards, daher in Next.js und
 * Nuxt gleich.
 */

/* Functions */

/**
 * Macht aus Ereignissen einen Stream für `new Response(…)`.
 *
 * @remarks
 * `pull` holt das nächste Ereignis erst, wenn der Browser wieder etwas aufnehmen
 * kann. Schließt er die Verbindung, ruft die Laufzeit `cancel` auf.
 *
 * @param events - Ereignisse, z. B. aus `runSuggestions`
 * @param onCancel - Wird aufgerufen, wenn der Browser die Verbindung schließt
 * @returns Stream mit einer Zeile je Ereignis
 */
export function toNdjsonStream(
  events: AsyncIterator<unknown>,
  onCancel: () => void,
): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  return new ReadableStream({
    async pull(controller) {
      const { value, done } = await events.next();
      if (done) controller.close();
      else controller.enqueue(encoder.encode(`${JSON.stringify(value)}\n`));
    },
    cancel: onCancel,
  });
}
