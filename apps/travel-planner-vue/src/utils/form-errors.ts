/**
 * Form-Errors – Fehlermeldungen aus Vue Hook Form als Text.
 *
 * @remarks
 * Vue Hook Form liefert je Feld entweder direkt den Text oder ein Objekt mit
 * `message` (`FieldErrorValue`). Die Formularfelder erwarten nur den Text.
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
