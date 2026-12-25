/**
 * Form-Errors – Fehlermeldungen aus Vue Hook Form als Text.
 *
 * @remarks
 * Vue Hook Form liefert je Feld entweder direkt den Text oder ein Objekt mit
 * `message` (`FieldErrorValue`). Die Formularfelder erwarten nur den Text.
 *
 * Nuxt: dazu {@link toServerErrorMessage} für Fehler der eigenen Server-Routen
 * (`$fetch` wirft einen `FetchError`, die Meldung steht in `data.message`).
 *
 * Vor Phase 11b: `app/utils/form-errors.ts`.
 */

/* Imports */
import { type FieldErrorValue, isFieldError } from '@vuehookform/core';

/* Functions */

/**
 * Liefert den Text einer Fehlermeldung.
 *
 * @param error - Fehler eines Feldes, z. B. `formState.value.errors.email`
 * @returns Meldung oder `undefined`, wenn das Feld gültig ist
 */
export function toErrorMessage(error: FieldErrorValue | undefined): string | undefined {
  if (!error) return undefined;
  return isFieldError(error) ? error.message : error;
}

/**
 * Liefert die Meldung eines Fehlers aus `$fetch`, z. B. „E-Mail oder Passwort ist falsch.“.
 *
 * @remarks
 * Die Server-Routen setzen die deutsche Meldung als `message` (`createError`);
 * sie kommt im JSON-Body als `data.message` an. Nicht `statusMessage`: Das
 * steht in der HTTP-Statuszeile, dort entfernt h3 Umlaute („Für“ → „Fr“).
 * Ohne Antwort (z. B. Server nicht erreichbar) gibt es eine allgemeine Meldung.
 *
 * @param error - Gefangener Fehler aus `$fetch`
 * @returns Meldung für `FormError`
 */
export function toServerErrorMessage(error: unknown): string {
  // Vor der Korrektur: Meldung aus der Statuszeile (ohne Umlaute)
  // const statusMessage = (error as { statusMessage?: unknown } | null)?.statusMessage;
  const message = (error as { data?: { message?: unknown } } | null)?.data?.message;
  return typeof message === 'string' && message
    ? message
    : 'Das hat nicht geklappt. Bitte versuche es erneut.';
}
