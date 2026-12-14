/**
 * Konstanten der App, die Kommandos und Specs gemeinsam brauchen.
 *
 * @remarks
 * Eigene Datei statt Export aus `commands.ts`: Ein Import von `commands.ts` in
 * einer Spec würde die Kommandos ein zweites Mal registrieren.
 */

/** Speicherschlüssel der Sitzung (siehe `src/utils/auth-storage.ts` der App). */
export const SESSION_STORAGE_KEY = 'travel-planner.session';
