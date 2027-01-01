/**
 * GET /api/destinations – alle Reiseziele des Katalogs (öffentlich).
 *
 * @remarks
 * Nitro leitet Pfad und Methode aus dem Dateinamen ab: `index.get.ts` unter
 * `server/api/destinations/` antwortet auf `GET /api/destinations`. Die Seite
 * liest die Daten mit `useFetch('/api/destinations')`; beim Server-Rendern ruft
 * Nuxt die Route direkt auf, ohne Umweg über HTTP.
 *
 * Fehler der Datenbank wirft Nitro als `500` weiter; die technische Meldung
 * erscheint in der Produktion nicht im Browser.
 *
 * Vergleich: Next.js liest den Service direkt in der Server Component,
 * React und Vue fragen die Mock-API (json-server) ab.
 *
 * @workshop nuxt
 * @exercise nuxt/06.1 REST-API für Reiseziele erstellen\Liste der Reiseziele ausliefern
 */

/* Imports */
import { defineHandler } from 'nuxt/server';

import { getDestinations } from '../../services/destination.service';

/* Handler */
export default defineHandler(() => getDestinations());
