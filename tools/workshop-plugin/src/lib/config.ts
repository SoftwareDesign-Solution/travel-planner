/**
 * Konfiguration des Exports: eine Datei je Kurs unter `tools/workshops/`.
 *
 * @remarks
 * Kurse ohne besondere Regeln brauchen keine Datei. Abschnitte:
 * - `files`, `packageJson`: was nur dieser Kurs bekommt; alle anderen Exporte entfernen es
 * - `paths`: Dateien, die erst mit einer Aufgabe an ihren Platz umziehen
 * - `labs`: mitgelieferte Dateien, die der Export in die Lab-Ordner kopiert
 * - `remove`: Dateien, die nur das Monorepo braucht
 * - `from`: Dateien ohne Marker (z. B. YAML und SQL), die es erst ab einer Aufgabe gibt
 * - `devDependencies`, `scripts`: Werkzeuge und Scripts des eigenständigen Projekts
 *
 * Vorlagen, die Dateien der App ersetzen, liegen unter `tools/workshops/<kurs>/`
 * (siehe `standalone.ts`).
 *
 * Vorher: `tools/workshop-files.json` und `tools/workshop-paths.json` für alle Kurse.
 */

/* Imports */
// Vorher: Default-Import (beim Übersetzen nach CommonJS ohne esModuleInterop undefined)
// import fs from 'node:fs';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
// import path from 'node:path';
import { join } from 'node:path';

import type {
  ExerciseId, FileRule, LabRule, PathRule, Report, Stage, ToolRule, WorkshopConfig, WorkshopConfigs,
} from './types';

import { KNOWN_COURSES } from './courses';
import { isSolved, parseExerciseId } from './stages';

/* Funktionen */

/** Glob mit `*` und `**` als regulärer Ausdruck (Pfade mit `/`). */
export function globToRegExp(glob: string): RegExp {
  let re = '';
  for (let i = 0; i < glob.length; i++) {
    const c = glob[i];
    if (c === '*' && glob[i + 1] === '*') {
      re += glob[i + 2] === '/' ? '(?:.*/)?' : '.*';
      i += glob[i + 2] === '/' ? 2 : 1;
    } else if (c === '*') re += '[^/]*';
    else re += c.replace(/[.+?^${}()|[\]\\]/g, '\\$&');
  }
  return new RegExp(`^${re}$`);
}

/* Dateien je Kurs (tools/workshops/<kurs>.json) */

/** Ordner der Konfiguration, relativ zum Workspace-Root. */
export const CONFIG_FOLDER = 'tools/workshops';

/** Erlaubte Abschnitte; ein Tippfehler bliebe sonst ohne Wirkung. */
const SECTIONS = new Set([
  '$comment', '$schema', 'devDependencies', 'files', 'from', 'labs', 'packageJson', 'paths', 'remove', 'scripts',
]);

/**
 * Liest die Konfiguration aller Kurse.
 *
 * @remarks
 * Auch für den Export eines einzelnen Kurses nötig: Er entfernt, was anderen
 * Kursen vorbehalten ist (`files`, `packageJson`).
 */
export function loadWorkshopConfigs(root: string, report: Report): WorkshopConfigs {
  const folder = join(root, CONFIG_FOLDER);
  if (!existsSync(folder)) return {};
  const configs: WorkshopConfigs = {};
  for (const file of readdirSync(folder).filter((name) => name.endsWith('.json')).sort()) {
    const course = file.slice(0, -'.json'.length);
    const config = JSON.parse(readFileSync(join(folder, file), 'utf8')) as WorkshopConfig;
    if (!KNOWN_COURSES.has(course)) report(new Error(`${CONFIG_FOLDER}/${file}: unbekannter Kurs „${course}“`));
    for (const section of Object.keys(config)) {
      if (!SECTIONS.has(section)) report(new Error(`${CONFIG_FOLDER}/${file}: unbekannter Abschnitt „${section}“`));
    }
    configs[course] = config;
  }
  return configs;
}

// Vorher: Dateien aller Kurse aus tools/workshop-files.json
// export function loadWorkshopFiles(root: string): WorkshopFiles {
//   const file = join(root, 'tools/workshop-files.json');
//   if (!existsSync(file)) return {};
//   const config = JSON.parse(readFileSync(file, 'utf8')) as WorkshopFiles & { $comment?: unknown };
//   delete config.$comment;
//   return config;
// }

/* Kursdateien (files, packageJson) */

/** Ist die Datei (relativ zur App) einem Kurs vorbehalten, den der Export nicht enthält? */
export function isExcludedFile(relative: string, courses: Set<string>, configs: WorkshopConfigs): boolean {
  return Object.entries(configs).some(
    ([owner, { files = [] }]) =>
      !courses.has(owner) && files.some((glob) => globToRegExp(glob).test(relative)),
  );
}

/** Entfernt Scripts, Nx-Targets, Pakete und Schlüssel fremder Kurse aus der `package.json`. */
export function filterPackageJson(text: string, courses: Set<string>, configs: WorkshopConfigs): string {
  const pkg = JSON.parse(text) as Record<string, Record<string, unknown> | undefined> & {
    nx?: { targets?: Record<string, unknown> };
  };
  for (const [owner, { packageJson = {} }] of Object.entries(configs)) {
    if (courses.has(owner)) continue;
    for (const name of packageJson.scripts ?? []) delete pkg.scripts?.[name];
    for (const name of packageJson.nxTargets ?? []) delete pkg.nx?.targets?.[name];
    for (const name of packageJson.dependencies ?? []) {
      delete pkg.dependencies?.[name];
      delete pkg.devDependencies?.[name];
    }
    for (const name of packageJson.keys ?? []) delete pkg[name];
  }
  return `${JSON.stringify(pkg, null, 2)}\n`;
}

/* Spätere Umzüge (paths) */

/**
 * Regeln für Dateien, die erst mit einer Aufgabe an ihren Platz im Referenzprojekt umziehen.
 *
 * @remarks
 * Beispiel: Die UI-Bausteine der Nuxt-App liegen in `layers/ui/app/`. Die Teilnehmer
 * verschieben sie aber erst in Aufgabe 21 dorthin, vorher gehören sie nach `app/`.
 *
 * @returns Regeln des Kurses mit gelesener Aufgabennummer
 */
export function readPathRules(configs: WorkshopConfigs, course: string, report: Report): PathRule[] {
  // Vorher: Regeln aller Kurse aus tools/workshop-paths.json lesen
  // const file = join(root, 'tools/workshop-paths.json');
  // if (!existsSync(file)) return [];
  // const config = JSON.parse(readFileSync(file, 'utf8')) as Record<string, Partial<PathRule>[] | undefined>;
  // const rules = config[course] ?? [];
  const rules = configs[course]?.paths ?? [];
  return rules.flatMap((rule) => {
    const exercise = parseExerciseId(rule.before ?? '');
    // Ordner auf beiden Seiten, sonst entstünden Pfade wie `appcomponents/…`
    const sameKind = rule.from?.endsWith('/') === rule.to?.endsWith('/');
    if (exercise?.course === course && rule.from && rule.to && sameKind) {
      return [{ before: rule.before ?? '', from: rule.from, to: rule.to, exercise }];
    }
    report(new Error(`${CONFIG_FOLDER}/${course}.json: ungültige Regel in „paths“: ${JSON.stringify(rule)}`));
    return [];
  });
}

/** Pfad einer Datei in diesem Stand; ohne passende Regel unverändert. */
export function resolvePath(relative: string, rules: PathRule[], course: string, stage: Stage): string {
  for (const { exercise, from, to } of rules) {
    if (isSolved(exercise, course, stage)) continue;
    if (from.endsWith('/') ? relative.startsWith(from) : relative === from) {
      return to + relative.slice(from.length);
    }
  }
  return relative;
}

/* Mitgelieferte Dateien (labs) */

/**
 * Dateien, die der Export aus dem Referenzprojekt in den Lab-Ordner einer Aufgabe kopiert.
 *
 * @remarks
 * Ziel ist `labs/exercise-<N>-<name>/files/<pfad>`. So liegt jede Datei nur einmal
 * im Referenzprojekt. Abweichende Fassungen (z. B. mit eingebauten Fehlern) liegen
 * weiter von Hand im Lab-Ordner und stehen nicht in der Liste.
 */
export function readLabRules(configs: WorkshopConfigs, course: string, report: Report): LabRule[] {
  return Object.entries(configs[course]?.labs ?? {}).flatMap(([id, files]) => {
    const exercise = parseExerciseId(id);
    if (exercise?.course === course && exercise.minor === null && Array.isArray(files)) {
      return [{ major: exercise.major, files }];
    }
    report(new Error(`${CONFIG_FOLDER}/${course}.json: ungültiger Eintrag „${id}“ in „labs“ (Format ${course}/03)`));
    return [];
  });
}

/* Dateien ohne Marker (remove, from) */

/** Liest die Aufgabe eines Eintrags; meldet eine ungültige Kennung. */
function readExercise(id: string, course: string, section: string, report: Report): ExerciseId | null {
  const exercise = parseExerciseId(id);
  if (exercise?.course === course) return exercise;
  report(new Error(`${CONFIG_FOLDER}/${course}.json: ungültiger Eintrag „${id}“ in „${section}“ (Format ${course}/03 oder ${course}/03.1)`));
  return null;
}

/** Regeln aus `remove` und `from` des Kurses. */
export function readFileRules(configs: WorkshopConfigs, course: string, report: Report): FileRule[] {
  const { remove = [], from = {} } = configs[course] ?? {};
  return [
    ...remove.map((glob) => ({ glob, exercise: null })),
    ...Object.entries(from).flatMap<FileRule>(([id, globs]) => {
      const exercise = readExercise(id, course, 'from', report);
      return exercise ? globs.map((glob) => ({ glob, exercise })) : [];
    }),
  ];
}

/** Gibt es die Datei (relativ zur App) in diesem Stand? Ohne passende Regel ja. */
export function isAvailable(relative: string, rules: FileRule[], course: string, stage: Stage): boolean {
  return rules.every(
    ({ glob, exercise }) =>
      !globToRegExp(glob).test(relative) || (exercise !== null && isSolved(exercise, course, stage)),
  );
}

/* Werkzeuge (devDependencies) */

/** Werkzeuge des Kurses; `null`, wenn seine `package.json` unverändert bleibt. */
export function readToolRules(configs: WorkshopConfigs, course: string, report: Report): ToolRule[] | null {
  const tools = configs[course]?.devDependencies;
  if (!tools) return null;
  return Object.entries(tools).flatMap<ToolRule>(([id, names]) => {
    if (id === 'main') return names.map((name) => ({ name, exercise: null }));
    const exercise = readExercise(id, course, 'devDependencies', report);
    return exercise ? names.map((name) => ({ name, exercise })) : [];
  });
}
