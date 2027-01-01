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

/** Regel aus `paths` in `tools/workshops/<kurs>.json` mit gelesener Aufgabe. */
export interface PathRule {
  before: string;
  from: string;
  to: string;
  exercise: ExerciseId;
}

/** Mitgelieferte Dateien einer Aufgabe aus `labs` in `tools/workshops/<kurs>.json`. */
export interface LabRule {
  /** Nummer der Aufgabe. */
  major: number;
  /** Pfade im Referenzprojekt, relativ zum App-Ordner, Muster mit `*` und `**`. */
  files: string[];
}

/** Dateien und `package.json`-Einträge, die nur dieser Kurs bekommt. */
export interface CourseFiles {
  files?: string[];
  packageJson?: {
    scripts?: string[];
    nxTargets?: string[];
    dependencies?: string[];
    keys?: string[];
  };
}

/** Inhalt von `tools/workshops/<kurs>.json`. */
export interface WorkshopConfig extends CourseFiles {
  $comment?: unknown;
  /** Dateien, die erst mit einer Aufgabe an ihren Platz umziehen. */
  paths?: Partial<Omit<PathRule, 'exercise'>>[];
  /** Mitgelieferte Dateien je Aufgabe, z. B. `"next/03": ["src/…"]`. */
  labs?: Record<string, string[]>;
}

/** Konfigurationen aller Kurse (Kurs → Inhalt). */
// Vorher: export type WorkshopFiles = Record<string, CourseFiles>;
export type WorkshopConfigs = Record<string, WorkshopConfig>;

/** Datei aus Git, relativ zum Workspace-Root. */
export interface GitFile {
  file: string;
  /** `skip-worktree`: Inhalt aus dem letzten Commit lesen. */
  skipWorktree: boolean;
}
