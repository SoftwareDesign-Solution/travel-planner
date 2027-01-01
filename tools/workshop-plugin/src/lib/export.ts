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
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
// import path from 'node:path';
import { basename, dirname, extname, join, relative as relativePath, resolve } from 'node:path';

import type { FoundExercise, GitFile, Report, Stage, WorkshopConfigs } from './types';

import {
  CONFIG_FOLDER, globToRegExp, isAvailable, isExcludedFile, loadWorkshopConfigs, readFileRules, readLabRules, readPathRules,
  resolvePath,
} from './config';
import { includedCourses } from './courses';
import { listProjectFiles, readProjectFile } from './files';
import { highlight, logErrors, logNote, logSuccess, muted, removed } from './log';
import { resolveFile } from './markers';
import { findTitleConflicts, parseStage, slugify, splitTitle, stagesFor } from './stages';
import {
  BASE_TSCONFIG, clearStage, createBaseTsconfig, createPackageJson, filterJournal, RE_JOURNAL, readTemplates,
  useOwnBaseTsconfig, usesBaseTsconfig, WORKSPACE_FILE, writeInstallFiles,
} from './standalone';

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

/* Mitgelieferte Dateien */

/** Datei für einen Lab-Ordner. */
export interface LabFile {
  /** Ziel relativ zum Export, z. B. `labs/exercise-3-detailseiten/files/src/app/page.tsx`. */
  targetPath: string;
  content: Buffer | string;
}

/**
 * Mitgelieferte Dateien aus `labs` in `tools/workshops/<kurs>.json`.
 *
 * @remarks
 * Der Inhalt entspricht immer dem Lösungsstand der jeweiligen Aufgabe, egal
 * welcher Stand gerade exportiert wird. Fehlt der Lab-Ordner einer Aufgabe
 * noch, wird sie übersprungen.
 */
export function collectLabFiles(
  target: ExportTarget,
  course: string,
  entries: GitFile[],
  configs: WorkshopConfigs,
  report: Report,
): LabFile[] {
  const { root, appRoot } = target;
  const pathRules = readPathRules(configs, course, () => undefined);
  const configFile = `${CONFIG_FOLDER}/${course}.json`;
  const files = entries.map((entry) => ({ entry, relative: entry.file.slice(appRoot.length + 1) }));
  const existing = new Set(files.map(({ relative }) => relative));
  const sources = files.filter(({ relative }) => !relative.startsWith('labs/'));

  return readLabRules(configs, course, report).flatMap(({ major, files: globs }) => {
    const id = `${course}/${String(major).padStart(2, '0')}`;
    const folder = [...existing].map((file) => new RegExp(`^labs/exercise-${major}-[^/]+(?=/)`).exec(file)?.[0]).find(Boolean);
    if (!folder) return [];

    const stage = parseStage(`solution-${major}`);
    const selected = new Map<string, GitFile>();
    for (const glob of globs) {
      const pattern = globToRegExp(glob);
      const matches = sources.filter(({ relative }) => pattern.test(relative));
      if (matches.length === 0) report(new Error(`${configFile}: ${id}: keine Datei für „${glob}“`));
      for (const { entry, relative } of matches) selected.set(relative, entry);
    }

    return [...selected].flatMap<LabFile>(([relative, entry]) => {
      const targetPath = `${folder}/files/${resolvePath(relative, pathRules, course, stage)}`;
      if (existing.has(targetPath)) {
        report(new Error(`${configFile}: ${id}: ${targetPath} liegt schon von Hand im Lab-Ordner`));
        return [];
      }
      const source = readProjectFile(root, entry);
      if (!TEXT_EXTENSIONS.has(extname(relative))) return [{ targetPath, content: source }];
      // Fehler in den Markern meldet schon exportStage
      const content = resolveFile(source.toString('utf8'), entry.file, course, stage, () => undefined, []);
      if (content === null) {
        report(new Error(`${configFile}: ${id}: ${relative} gibt es in Aufgabe ${major} noch nicht`));
        return [];
      }
      return [{ targetPath, content }];
    });
  });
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
  // sharedInstall: Pakete liegen im Kurs-Ordner (writeInstallFiles), nicht im Stand
  { outDir, write, sharedInstall = false }: { outDir?: string; write: boolean; sharedInstall?: boolean },
): StageResult {
  const { root, appRoot } = target;
  const courses = includedCourses(course);
  const appPrefix = `${appRoot}/`;
  const errors: string[] = [];
  const found: FoundExercise[] = [];
  const report = (error: Error) => errors.push(error.message);
  // Vorher: loadWorkshopFiles(root) und loadPathRules(root, course, report)
  const configs = loadWorkshopConfigs(root, report);
  const pathRules = readPathRules(configs, course, report);
  const fileRules = readFileRules(configs, course, report);
  const templates = readTemplates(root, course);
  /** Zielpfad → Quelldatei, um doppelte Ziele zu erkennen. */
  const targets = new Map<string, string>();
  let written = 0;
  let skipped = 0;
  let needsBaseTsconfig = false;

  // Vorher: for (const entry of listProjectFiles(root, appRoot)) {
  const entries = listProjectFiles(root, appRoot);
  const names = entries.map(({ file }) => file.slice(appPrefix.length));
  for (const { glob } of fileRules) {
    const pattern = globToRegExp(glob);
    if (![...names, ...templates.keys()].some((name) => pattern.test(name))) {
      report(new Error(`${CONFIG_FOLDER}/${course}.json: keine Datei für „${glob}“`));
    }
  }
  /** SQL-Dateien des Stands, für das Verzeichnis der Migrationen. */
  const migrations = new Set(
    names
      .filter((name) => name.endsWith('.sql') && isAvailable(name, fileRules, course, stage))
      .map((name) => basename(name, '.sql')),
  );

  for (const entry of entries) {
    const relative = entry.file.slice(appPrefix.length);
    // Vorher: nur isExcludedFile
    if (
      isExcludedFile(relative, courses, configs) ||
      !isAvailable(relative, fileRules, course, stage) ||
      templates.has(relative)
    ) {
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
      // Vorher: filterPackageJson(content.toString('utf8'), courses, configs)
      content = createPackageJson(root, content.toString('utf8'), course, stage, configs, report);
    } else if (RE_JOURNAL.test(relative)) {
      const journal = filterJournal(content.toString('utf8'), migrations);
      if (journal === null) {
        skipped++;
        continue;
      }
      content = journal;
    } else if (usesBaseTsconfig(relative, content)) {
      // Die Basis liegt im Export neben der tsconfig statt im Monorepo
      content = useOwnBaseTsconfig(content.toString('utf8'));
      needsBaseTsconfig = true;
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

  if (needsBaseTsconfig && !targets.has(BASE_TSCONFIG)) {
    if (write && outDir) writeFileSync(join(outDir, BASE_TSCONFIG), createBaseTsconfig(root));
    written++;
  }

  // Vorlagen des Kurses, auch mit Markern (tools/workshops/<kurs>/)
  for (const [targetPath, template] of templates) {
    if (!isAvailable(targetPath, fileRules, course, stage)) continue;
    // Sonst wäre der Stand ein eigener Workspace, und pnpm installierte dort noch einmal
    if (sharedInstall && targetPath === WORKSPACE_FILE) continue;
    const content = TEXT_EXTENSIONS.has(extname(targetPath))
      ? resolveFile(template, `${CONFIG_FOLDER}/${course}/${targetPath}`, course, stage, report, found)
      : template;
    if (content === null) continue;
    if (write && outDir) {
      const file = join(outDir, targetPath);
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, content);
    }
    written++;
  }

  // Mitgelieferte Dateien in die Lab-Ordner kopieren (labs in tools/workshops/<kurs>.json)
  for (const { targetPath, content } of collectLabFiles(target, course, entries, configs, report)) {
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

/* Liste */

/**
 * Aufgaben als Tabelle: Nummer, Aufgabe, Teilaufgabe und Fundstelle.
 *
 * @remarks
 * Nennt der Marker einer Teilaufgabe nur deren Titel, steht in der Spalte
 * „Aufgabe“ „fehlt“ – ohne ihn stimmt der Branch-Name nicht. „–“ heißt: Der
 * Marker gehört zur ganzen Aufgabe.
 */
export function formatExercises(exercises: FoundExercise[]): string[] {
  const rows = [...exercises]
    .sort((a, b) => a.major - b.major || (a.minor ?? 0) - (b.minor ?? 0))
    .map((exercise) => {
      const { task, subtask } = splitTitle(exercise);
      const place = `${exercise.file}:${exercise.line}${exercise.wholeFile ? ' (ganze Datei)' : ''}`;
      return { id: exercise.id, task, subtask, place };
    });
  const width = (header: string, values: string[]) => Math.max(header.length, ...values.map((value) => value.length));
  const idWidth = width('Nummer', rows.map(({ id }) => id));
  const taskWidth = width('Aufgabe', rows.map(({ task }) => task));
  const subtaskWidth = width('Teilaufgabe', rows.map(({ subtask }) => subtask));

  // Erst auffüllen, dann färben: Farbcodes zählen sonst zur Breite
  return [
    muted(`${'Nummer'.padEnd(idWidth)}  ${'Aufgabe'.padEnd(taskWidth)}  ${'Teilaufgabe'.padEnd(subtaskWidth)}  Datei`),
    ...rows.map(({ id, task, subtask, place }) =>
      [
        highlight(id.padEnd(idWidth)),
        task ? task.padEnd(taskWidth) : removed('fehlt'.padEnd(taskWidth)),
        subtask ? subtask.padEnd(subtaskWidth) : muted('–'.padEnd(subtaskWidth)),
        muted(place),
      ].join('  '),
    ),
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
 * nach `<out>/<kurs>/<stand>/` geschrieben. In `<out>/<kurs>/` liegen danach
 * auch die Dateien für ein gemeinsames `pnpm install`.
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
    // Vorher: eine Zeile je Marker mit dem ganzen Titel (Aufgabe\Teilaufgabe)
    // console.log(`${highlight(exercise.id.padEnd(24))} ${exercise.title.padEnd(40)} ${muted(place)}`);
    else for (const line of formatExercises(own)) console.log(line);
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
  const courseDir = resolve(target.root, options.out ?? 'dist/workshops', course);
  for (const stage of stages) {
    // Vorher: const outDir = resolve(target.root, options.out ?? 'dist/workshops', course, stage.name);
    const outDir = join(courseDir, stage.name);
    // Vorher: rmSync(outDir, { recursive: true, force: true });
    clearStage(outDir);
    const { errors, written, skipped } = exportStage(target, course, stage, { outDir, write: true, sharedInstall: true });
    // Vorher: console.log(`${course} · ${stage.name}: ${written} Dateien → ${relativePath(target.root, outDir)} (${skipped} ausgelassen)`);
    const place = `→ ${relativePath(target.root, outDir)} (${skipped} ausgelassen)`;
    console.log(`${course} · ${highlight(stage.name)}: ${written} Dateien ${muted(place)}`);
    if (printErrors(errors)) failed = true;
  }

  if (writeInstallFiles(target, course, courseDir)) {
    logNote('Pakete installieren', `cd ${courseDir}`, 'pnpm install', 'Danach läuft in jedem Stand pnpm dev.');
  }
  return !failed;
}
