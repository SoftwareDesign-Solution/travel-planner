/**
 * Konfiguration des Exports: `tools/workshop-files.json` und `tools/workshop-paths.json`.
 */

/* Imports */
// Vorher: Default-Import (beim Übersetzen nach CommonJS ohne esModuleInterop undefined)
// import fs from 'node:fs';
import { existsSync, readFileSync } from 'node:fs';
// import path from 'node:path';
import { join } from 'node:path';

import type { PathRule, Report, Stage, WorkshopFiles } from './types';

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

/* Kursdateien (tools/workshop-files.json) */

/** Liest `tools/workshop-files.json`; fehlt die Datei, gilt `{}`. */
export function loadWorkshopFiles(root: string): WorkshopFiles {
  const file = join(root, 'tools/workshop-files.json');
  if (!existsSync(file)) return {};
  const config = JSON.parse(readFileSync(file, 'utf8')) as WorkshopFiles & { $comment?: unknown };
  delete config.$comment;
  return config;
}

/** Ist die Datei (relativ zur App) einem Kurs vorbehalten, den der Export nicht enthält? */
export function isExcludedFile(relative: string, courses: Set<string>, workshopFiles: WorkshopFiles): boolean {
  return Object.entries(workshopFiles).some(
    ([owner, { files = [] }]) =>
      !courses.has(owner) && files.some((glob) => globToRegExp(glob).test(relative)),
  );
}

/** Entfernt Scripts, Nx-Targets, Pakete und Schlüssel fremder Kurse aus der `package.json`. */
export function filterPackageJson(text: string, courses: Set<string>, workshopFiles: WorkshopFiles): string {
  const pkg = JSON.parse(text) as Record<string, Record<string, unknown> | undefined> & {
    nx?: { targets?: Record<string, unknown> };
  };
  for (const [owner, { packageJson = {} }] of Object.entries(workshopFiles)) {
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

/* Spätere Umzüge (tools/workshop-paths.json) */

/**
 * Regeln für Dateien, die erst mit einer Aufgabe an ihren Platz im Referenzprojekt umziehen.
 *
 * @remarks
 * Beispiel: Die UI-Bausteine der Nuxt-App liegen in `layers/ui/app/`. Die Teilnehmer
 * verschieben sie aber erst in Aufgabe 21 dorthin, vorher gehören sie nach `app/`.
 *
 * @returns Regeln des Kurses mit gelesener Aufgabennummer
 */
export function loadPathRules(root: string, course: string, report: Report): PathRule[] {
  const file = join(root, 'tools/workshop-paths.json');
  if (!existsSync(file)) return [];
  const config = JSON.parse(readFileSync(file, 'utf8')) as Record<string, Partial<PathRule>[] | undefined>;
  const rules = config[course] ?? [];
  return rules.flatMap((rule) => {
    const exercise = parseExerciseId(rule.before ?? '');
    // Ordner auf beiden Seiten, sonst entstünden Pfade wie `appcomponents/…`
    const sameKind = rule.from?.endsWith('/') === rule.to?.endsWith('/');
    if (exercise?.course === course && rule.from && rule.to && sameKind) {
      return [{ before: rule.before ?? '', from: rule.from, to: rule.to, exercise }];
    }
    report(new Error(`tools/workshop-paths.json: ungültige Regel für „${course}“: ${JSON.stringify(rule)}`));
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
