/**
 * Tageslimit für das Sprachmodell aus der Umgebung (`NUXT_AI_DAILY_LIMIT`).
 *
 * @remarks
 * Nuxt: Kopie aus Next.js; `runtimeConfig` ersetzt `process.env`. Nuxt wandelt Zahlen aus
 * der Umgebung schon um, daher prüft das Schema den Wert als Text.
 *
 * @workshop nuxt
 * @exercise nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

/* Imports */
import { z } from 'zod';

/* Constants */

/** Gilt ohne oder mit unbrauchbarer Einstellung; niedrig, weil jede Anfrage Geld kostet. */
const DEFAULT_DAILY_LIMIT = 5;

/* Schemas */

/** Ganze Zahl ab 0; ein leerer Wert zählt als nicht gesetzt, nicht als 0. */
const dailyLimitSchema = z.coerce.string().trim().regex(/^\d+$/).transform(Number);

/* Functions */

/**
 * Anfragen an das Sprachmodell pro Person und Tag; `mock` und `rules` zählen nicht.
 *
 * @remarks
 * Der Browser kennt die Umgebung nicht und bekommt den Wert über `GET /api/suggestions`.
 *
 * @returns Anzahl; `0` sperrt das Sprachmodell
 */
export function getDailyLimit(): number {
  return dailyLimitSchema.safeParse(useRuntimeConfig().ai.dailyLimit).data ?? DEFAULT_DAILY_LIMIT;
}
