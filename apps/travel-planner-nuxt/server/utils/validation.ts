/**
 * Validierung in Server-Routen – Zod-Fehler als einheitliche `422`-Antwort.
 *
 * @remarks
 * Server-Routen prüfen den Body mit denselben Schemas wie die Formulare
 * (`shared/schemas/`). Schlägt die Prüfung fehl, antwortet die Route mit `422`
 * und schickt die erste Meldung je Feld in `data.fieldErrors` mit; das
 * Formular zeigt sie an den Feldern an. Wie alles in `server/utils/` wird die
 * Funktion automatisch importiert.
 *
 * Meldungen stehen in `message`, nicht in `statusMessage`: h3 entfernt aus
 * `statusMessage` alle Zeichen außerhalb von ASCII (es landet in der
 * HTTP-Statuszeile) – aus „prüfe“ würde „prfe“. `message` steht im JSON-Body.
 */

/* Imports */
import type { z } from 'zod';

/* Interfaces / Types */

/** Anfrage einer Server-Route; abgeleitet statt aus `h3` importiert (bei pnpm keine direkte Abhängigkeit). */
type RouteEvent = Parameters<typeof readValidatedBody>[0];

/* Functions */

/**
 * Liest den Body und prüft ihn mit einem Zod-Schema.
 *
 * @param event - Anfrage der Server-Route
 * @param schema - Schema aus `shared/schemas/`
 * @returns Geprüfte Daten; bei Fehlern wirft die Funktion einen `422`-Fehler
 */
export async function readValidatedForm<T extends z.ZodType>(
  event: RouteEvent,
  schema: T,
): Promise<z.infer<T>> {
  const result = await readValidatedBody(event, (body) => schema.safeParse(body));
  if (!result.success) {
    const { fieldErrors } = result.error.flatten() as { fieldErrors: Record<string, string[]> };
    throw createError({
      statusCode: 422,
      message: 'Bitte prüfe deine Eingaben.',
      data: {
        fieldErrors: Object.fromEntries(
          Object.entries(fieldErrors).map(([field, messages]) => [field, messages[0]]),
        ),
      },
    });
  }
  return result.data;
}
