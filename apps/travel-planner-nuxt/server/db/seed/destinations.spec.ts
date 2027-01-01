/**
 * Prüft die Seed-Daten gegen das Destination-Schema.
 *
 * @remarks
 * Fängt Tippfehler in `destinations.json` ab, bevor sie beim Seed oder in der
 * App auffallen (z. B. ein Preis als Text oder ein ungültiger Slug). Gegenstück
 * zu `mock-data.spec.ts` der React-App. Läuft in Node statt jsdom, weil die
 * Datei per `fs` gelesen wird.
 *
 * @vitest-environment node
 *
 * @workshop nuxt
 * @exercise nuxt/25.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

/* Imports */
import { readFileSync } from 'node:fs';

import { destinationSchema } from '../../../shared/schemas/destination.schema';

/* Constants */
const data = JSON.parse(
  readFileSync(new URL('./destinations.json', import.meta.url), 'utf-8'),
) as unknown[];

describe('Seed-Daten (server/db/seed/destinations.json)', () => {
  it.each(data.map((destination, index) => [index, destination]))(
    'Reiseziel %i erfüllt das Destination-Schema',
    (_, destination) => {
      expect(() => destinationSchema.parse(destination)).not.toThrow();
    },
  );

  it('hat eindeutige IDs und Slugs', () => {
    const destinations = data.map((destination) => destinationSchema.parse(destination));
    expect(new Set(destinations.map((d) => d.id)).size).toBe(destinations.length);
    expect(new Set(destinations.map((d) => d.slug)).size).toBe(destinations.length);
  });

  it('verweist bei ähnlichen Zielen nur auf vorhandene Reiseziele', () => {
    const destinations = data.map((destination) => destinationSchema.parse(destination));
    const ids = new Set(destinations.map((d) => d.id));
    for (const destination of destinations) {
      for (const similarId of destination.details.similarDestinationIds) {
        expect(ids.has(similarId), `${destination.slug} → ${similarId}`).toBe(true);
      }
    }
  });
});
