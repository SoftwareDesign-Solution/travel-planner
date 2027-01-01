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
 * Meldungen stehen in `message`, nicht in `statusText`: Der Text landet in der
 * HTTP-Statuszeile, die nur ASCII erlaubt – aus „prüfe“ würde „prfe“.
 * `message` steht im JSON-Body.
 *
 * @workshop nuxt
 * @exercise nuxt/12.1 Formular für eigene Ziele mit Validierung erstellen\Eingaben auf dem Server prüfen
 */

/* Imports */
import type { RequestEvent } from 'nuxt/server';

import { createError, readValidatedBody } from 'nuxt/server';
import { z } from 'zod';

/* Functions */

/**
 * Liest den Body und prüft ihn mit einem Zod-Schema.
 *
 * @param event - Anfrage der Server-Route
 * @param schema - Schema aus `shared/schemas/`
 * @returns Geprüfte Daten; bei Fehlern wirft die Funktion einen `422`-Fehler
 */
export async function readValidatedForm<T extends z.ZodType>(
  event: RequestEvent,
  schema: T,
): Promise<z.infer<T>> {
  const result = await readValidatedBody(event, (body) => schema.safeParse(body));
  if (!result.success) {
    const { fieldErrors } = z.flattenError(result.error) as { fieldErrors: Record<string, string[]> };
    throw createError({
      status: 422,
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
