/**
 * Workshop-Stände erzeugen, prüfen und auflisten.
 *
 * @remarks
 * Übertragen aus `tools/export-workshop.mjs` (Funktionen `exportStage` und
 * `main`), Verhalten unverändert. Statt `process.cwd()` und `COURSES` bekommen
 * die Funktionen den Workspace-Root und den Projektordner der App.
 */

/* Imports */
// Vorher: Default-Import (beim Übersetzen nach CommonJS ohne esModuleInterop undefined)
// import fs from 'node:fs';
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
// import path from 'node:path';
import { dirname, extname, join, relative as relativePath, resolve } from 'node:path';

import type { FoundExercise, Stage } from './types';

import { filterPackageJson, isExcludedFile, loadPathRules, loadWorkshopFiles, resolvePath } from './config';
import { includedCourses } from './courses';
import { listProjectFiles, readProjectFile } from './files';
import { highlight, logErrors, logSuccess, muted } from './log';
import { resolveFile } from './markers';
import { findTitleConflicts, parseStage, slugify, stagesFor } from './stages';

/* Konstanten */

/** Dateien, in denen Marker aufgelöst werden. */
const TEXT_EXTENSIONS = new Set([
  '.ts', '.tsx', '.mts', '.cts', '.js', '.jsx', '.mjs', '.cjs', '.vue', '.mdx', '.html',
]);

/* Interfaces / Types */

/** App, aus der exportiert wird. */
export interface ExportTarget {
  /** Workspace-Root (absolut). */
  root: string;
  /** Projektordner relativ zum Root, z. B. `apps/travel-planner-nuxt`. */
  appRoot: string;
}

/** Ergebnis eines Stands. */
export interface StageResult {
  errors: string[];
  found: FoundExercise[];
  written: number;
  skipped: number;
}

/** Optionen für {@link runExport} (entsprechen der Kommandozeile des alten Skripts). */
export interface RunOptions {
  course: string;
  check?: boolean;
  list?: boolean;
  stage?: string;
  stages?: 'all';
  subtasks?: boolean;
  /** Zielordner, relativ zum Root oder absolut (Standard `dist/workshops`). */
  out?: string;
}

/* Export eines Stands */

/**
 * Erzeugt einen Stand eines Kurses.
 *
 * @param outDir Zielordner; nur nötig mit `write: true`
 * @returns Gefundene Aufgaben und Fehler
 */
export function exportStage(
  target: ExportTarget,
  course: string,
  stage: Stage,
  { outDir, write }: { outDir?: string; write: boolean },
): StageResult {
  const { root, appRoot } = target;
  const courses = includedCourses(course);
  const workshopFiles = loadWorkshopFiles(root);
  const appPrefix = `${appRoot}/`;
  const errors: string[] = [];
  const found: FoundExercise[] = [];
  const report = (error: Error) => errors.push(error.message);
  const pathRules = loadPathRules(root, course, report);
  /** Zielpfad → Quelldatei, um doppelte Ziele zu erkennen. */
  const targets = new Map<string, string>();
  let written = 0;
  let skipped = 0;

  for (const entry of listProjectFiles(root, appRoot)) {
    const relative = entry.file.slice(appPrefix.length);
    if (isExcludedFile(relative, courses, workshopFiles)) {
      skipped++;
      continue;
    }

    let content: Buffer | string = readProjectFile(root, entry);
    const extension = extname(relative);

    if (TEXT_EXTENSIONS.has(extension)) {
      const resolved = resolveFile(content.toString('utf8'), entry.file, course, stage, report, found);
      if (resolved === null) {
        skipped++;
        continue;
      }
      content = resolved;
    } else if (relative === 'package.json') {
      content = filterPackageJson(content.toString('utf8'), courses, workshopFiles);
    }

    const targetPath = resolvePath(relative, pathRules, course, stage);
    if (targets.has(targetPath)) {
      report(new Error(`${entry.file}: im Stand „${stage.name}“ gibt es ${targetPath} schon (aus ${targets.get(targetPath)})`));
      skipped++;
      continue;
    }
    targets.set(targetPath, entry.file);

    if (write && outDir) {
      const file = join(outDir, targetPath);
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, content);
    }
    written++;
  }

  // Gleiche Nummer, gleicher Titel: Aus dem Titel entsteht der Branch-Name
  errors.push(...findTitleConflicts(course, found));

  // Aufgabenblätter des Kurses beilegen (labs/<kurs>/ → labs/)
  const labs = join(root, 'labs', course);
  if (write && outDir && existsSync(labs)) cpSync(labs, join(outDir, 'labs'), { recursive: true });

  return { errors, found, written, skipped };
}

/* Stände eines Kurses */

/** Stand mit dem Titel seiner Aufgabe (leer bei `main` und `final`). */
export interface NamedStage {
  stage: Stage;
  title: string;
}

/**
 * Alle Stände eines Kurses in ihrer Reihenfolge: `main`, je Aufgabe `solution-<N>-<name>`, `final`.
 *
 * @param withSubtasks Auch Stände je Teilaufgabe
 */
export function listStages(target: ExportTarget, course: string, withSubtasks = false): NamedStage[] {
  const { found } = exportStage(target, course, parseStage('final'), { write: false });
  return [
    { stage: parseStage('main'), title: '' },
    ...stagesFor(course, found, withSubtasks).map(({ stage, title }) => {
      const parsed = parseStage(stage);
      return { stage: { ...parsed, name: `${parsed.name}${title ? `-${slugify(title)}` : ''}` }, title };
    }),
    { stage: parseStage('final'), title: '' },
  ];
}

/* Ablauf */

/** Gibt Fehler ohne Dubletten aus und liefert ihre Anzahl. */
function printErrors(errors: string[]): number {
  const unique = [...new Set(errors)];
  // Vorher: for (const error of unique) console.error(`  ✗ ${error}`);
  if (unique.length > 0) logErrors(`${unique.length} Fehler`, unique);
  return unique.length;
}

/**
 * Prüfen, Auflisten oder Exportieren eines Kurses.
 *
 * @remarks
 * Entspricht `main()` des alten Skripts für einen Kurs: `check` löst `main`
 * und `final` ohne Schreiben auf, `list` zeigt die Aufgaben, sonst wird der
 * Stand `stage` (Standard `final`) bzw. mit `stages: 'all'` jeder Stand
 * nach `<out>/<kurs>/<stand>/` geschrieben.
 *
 * @returns `true` ohne Fehler
 */
export function runExport(target: ExportTarget, options: RunOptions): boolean {
  const { course } = options;

  if (options.check) {
    const errors = ['main', 'final'].flatMap(
      (stageName) => exportStage(target, course, parseStage(stageName), { write: false }).errors,
    );
    const total = printErrors(errors);
    // Vorher: console.log(total ? `\n${total} Fehler` : 'Alle Marker in Ordnung.');
    if (total === 0) logSuccess(`${course}: alle Marker in Ordnung`);
    return total === 0;
  }

  if (options.list) {
    const { errors, found } = exportStage(target, course, parseStage('final'), { write: false });
    const own = found.filter((exercise) => exercise.course === course);
    if (own.length === 0) console.log(`Keine Aufgaben für ${course}.`);
    for (const exercise of own.sort((a, b) => a.major - b.major || (a.minor ?? 0) - (b.minor ?? 0))) {
      // Vorher: console.log(`${exercise.id.padEnd(24)} ${exercise.title.padEnd(40)} ${exercise.file}:${exercise.line}${exercise.wholeFile ? ' (ganze Datei)' : ''}`);
      const place = `${exercise.file}:${exercise.line}${exercise.wholeFile ? ' (ganze Datei)' : ''}`;
      console.log(`${highlight(exercise.id.padEnd(24))} ${exercise.title.padEnd(40)} ${muted(place)}`);
    }
    return printErrors(errors) === 0;
  }

  let stages: Stage[];
  if (options.stages === 'all') {
    // Vorher: Stände direkt hier ermitteln (jetzt in listStages, gemeinsam mit dem Executor publish)
    // const { found } = exportStage(target, course, parseStage('final'), { write: false });
    // stages = [
    //   parseStage('main'),
    //   ...stagesFor(course, found, options.subtasks).map(({ stage, title }) => {
    //     const parsed = parseStage(stage);
    //     return { ...parsed, name: `${parsed.name}${title ? `-${slugify(title)}` : ''}` };
    //   }),
    //   parseStage('final'),
    // ];
    stages = listStages(target, course, options.subtasks).map(({ stage }) => stage);
  } else {
    stages = [parseStage(options.stage ?? 'final')];
  }

  let failed = false;
  for (const stage of stages) {
    const outDir = resolve(target.root, options.out ?? 'dist/workshops', course, stage.name);
    rmSync(outDir, { recursive: true, force: true });
    const { errors, written, skipped } = exportStage(target, course, stage, { outDir, write: true });
    // Vorher: console.log(`${course} · ${stage.name}: ${written} Dateien → ${relativePath(target.root, outDir)} (${skipped} ausgelassen)`);
    const place = `→ ${relativePath(target.root, outDir)} (${skipped} ausgelassen)`;
    console.log(`${course} · ${highlight(stage.name)}: ${written} Dateien ${muted(place)}`);
    if (printErrors(errors)) failed = true;
  }
  return !failed;
}
