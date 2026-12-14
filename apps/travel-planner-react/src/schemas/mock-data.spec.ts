/**
 * Prüft die Demodaten der Mock-API gegen die Schemas.
 *
 * @remarks
 * Fängt Tippfehler in `mock-api/data.json` ab, bevor sie in der App als
 * Laufzeitfehler auftauchen (z. B. ein Preis als Text oder ein ungültiger Slug).
 * Läuft in Node statt jsdom, weil die Datei per `fs` gelesen wird.
 *
 * @vitest-environment node
 */

/* Imports */
import { readFileSync } from 'node:fs';

import { destinationSchema } from './destination.schema';

/* Constants */
const data = JSON.parse(
  readFileSync(new URL('../../mock-api/data.json', import.meta.url), 'utf-8'),
) as { destinations: unknown[] };

describe('Demodaten (mock-api/data.json)', () => {
  it.each(data.destinations.map((destination, index) => [index, destination]))(
    'Reiseziel %i erfüllt das Destination-Schema',
    (_, destination) => {
      expect(() => destinationSchema.parse(destination)).not.toThrow();
    },
  );

  it('hat eindeutige IDs und Slugs', () => {
    const destinations = data.destinations.map((destination) => destinationSchema.parse(destination));
    expect(new Set(destinations.map((d) => d.id)).size).toBe(destinations.length);
    expect(new Set(destinations.map((d) => d.slug)).size).toBe(destinations.length);
  });

  it('verweist bei ähnlichen Zielen nur auf vorhandene Reiseziele', () => {
    const destinations = data.destinations.map((destination) => destinationSchema.parse(destination));
    const ids = new Set(destinations.map((d) => d.id));
    for (const destination of destinations) {
      for (const similarId of destination.details.similarDestinationIds) {
        expect(ids.has(similarId), `${destination.slug} → ${similarId}`).toBe(true);
      }
    }
  });
});
