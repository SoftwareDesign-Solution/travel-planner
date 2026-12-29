/**
 * Optionen des Executors `publish` (siehe `schema.json`).
 */
export interface PublishExecutorSchema {
  /** Kurs, der veröffentlicht wird. */
  course: string;
  /** Wirklich übertragen; ohne Angabe Probelauf. */
  push?: boolean;
  /** Termin als Tag (`JJJJ-MM-TT`); mit `push` Pflicht. */
  tag?: string;
  /** Auch Branches je Teilaufgabe. */
  subtasks?: boolean;
  /** Anderes Ziel: `<owner>/<name>` oder Git-Adresse. */
  repository?: string;
  /** Ordner für das lokale Git-Repository (Standard: im Temp-Ordner). */
  out?: string;
}
