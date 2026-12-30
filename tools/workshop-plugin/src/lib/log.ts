/**
 * Farbige Ausgabe der Executors.
 *
 * @remarks
 * Überschriften mit Text darunter kommen aus `output` von `@nx/devkit` und
 * sehen damit aus wie die Meldungen von Nx. Einzelne Wörter färbt `styleText`
 * aus Node.js.
 *
 * Nx schaltet Farben für seine Tasks immer ein, auch beim Umleiten in eine
 * Datei. Ohne Farben: `FORCE_COLOR=0` setzen (`NO_COLOR` wirkt dort nicht).
 */

/* Imports */
import { output } from '@nx/devkit';
import { styleText } from 'node:util';

/* Einzelne Wörter */

/** Etwas kommt neu dazu (grün). */
export const added = (text: string) => styleText('green', text);

/** Etwas Vorhandenes wird ersetzt (gelb). */
export const changed = (text: string) => styleText('yellow', text);

/** Etwas wird gelöscht (rot). */
export const removed = (text: string) => styleText('red', text);

/** Namen, die auffallen sollen, z. B. Kurs, Aufgabe oder Tag (cyan). */
export const highlight = (text: string) => styleText('cyan', text);

/** Nebensächliches wie Pfade und Commit-Kürzel (grau). */
export const muted = (text: string) => styleText('gray', text);

/* Meldungen */

/** Abschluss ohne Fehler. */
export function logSuccess(title: string): void {
  output.success({ title });
}

/** Hinweis, z. B. zum Probelauf. */
export function logNote(title: string, ...lines: string[]): void {
  output.note({ title, bodyLines: lines });
}

/** Fehler, auf Wunsch mit einer Liste der Ursachen. */
export function logErrors(title: string, errors: string[] = []): void {
  output.error({ title, bodyLines: errors.map((error) => `${removed('✗')} ${error}`) });
}
