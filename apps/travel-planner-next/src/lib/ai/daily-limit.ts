/**
 * Tageslimit für das Sprachmodell aus der Umgebung (`AI_DAILY_LIMIT`).
 *
 * @workshop next
 * @exercise next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

/* Imports */
import 'server-only';
import { z } from 'zod';

/* Constants */

/** Gilt ohne oder mit unbrauchbarer Einstellung; niedrig, weil jede Anfrage Geld kostet. */
const DEFAULT_DAILY_LIMIT = 5;

/* Schemas */

/** Ganze Zahl ab 0; ein leerer Wert zählt als nicht gesetzt, nicht als 0. */
const dailyLimitSchema = z.string().trim().regex(/^\d+$/).transform(Number);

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
  return dailyLimitSchema.safeParse(process.env.AI_DAILY_LIMIT).data ?? DEFAULT_DAILY_LIMIT;
}
