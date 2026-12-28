/**
 * Gemeinsame Typen des Workshop-Exports.
 */

/** Eine Zeile einer Datei mit ihrer ursprünglichen Zeilennummer. */
export interface Line {
  /** Text der Zeile ohne Zeilenumbruch. */
  t: string;
  /** Zeilennummer in der Quelldatei (ab 1). */
  n: number;
}

/** Aufgaben-Kennung wie `react-basics/03.1`, zerlegt. */
export interface ExerciseId {
  course: string;
  major: number;
  /** Teilaufgabe; `null` bei einer Aufgabe ohne Teilnummer. */
  minor: number | null;
}

/** Eine im Code gefundene Aufgabe. */
export interface FoundExercise extends ExerciseId {
  id: string;
  title: string;
  file: string;
  line: number;
  /** Aufgabe über `@exercise` im Datei-Header (ganze Datei). */
  wholeFile?: boolean;
}

/** Stand eines Exports: `main`, `solution-<N>[.<M>]` oder `final`. */
export interface Stage {
  major: number;
  minor: number;
  /** Ordner- bzw. Branch-Name, z. B. `solution-3` oder `solution-3-routing`. */
  name: string;
}

/** Meldet einen Fehler, ohne den Export abzubrechen. */
export type Report = (error: Error) => void;

/** Regel aus `tools/workshop-paths.json` mit gelesener Aufgabe. */
export interface PathRule {
  before: string;
  from: string;
  to: string;
  exercise: ExerciseId;
}

/** Eintrag je Kurs in `tools/workshop-files.json`. */
export interface CourseFiles {
  files?: string[];
  packageJson?: {
    scripts?: string[];
    nxTargets?: string[];
    dependencies?: string[];
    keys?: string[];
  };
}

/** Inhalt von `tools/workshop-files.json` ohne `$comment`. */
export type WorkshopFiles = Record<string, CourseFiles>;

/** Datei aus Git, relativ zum Workspace-Root. */
export interface GitFile {
  file: string;
  /** `skip-worktree`: Inhalt aus dem letzten Commit lesen. */
  skipWorktree: boolean;
}
