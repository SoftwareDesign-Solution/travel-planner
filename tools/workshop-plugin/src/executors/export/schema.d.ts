/**
 * Optionen des Executors `export` (siehe `schema.json`).
 */
export interface ExportExecutorSchema {
  /** Kurse, die exportiert bzw. geprüft werden. */
  courses: string[];
  /** Nur die Marker prüfen, nichts schreiben. */
  check?: boolean;
  /** Aufgaben des Kurses auflisten. */
  list?: boolean;
  /** Stand: `main`, `final`, `solution-<N>` oder `solution-<N>.<M>`. */
  stage?: string;
  /** Alle Stände exportieren. */
  stages?: 'all';
  /** Mit `stages: 'all'` auch Stände je Teilaufgabe. */
  subtasks?: boolean;
  /** Zielordner, relativ zum Workspace-Root oder absolut. */
  out?: string;
}
