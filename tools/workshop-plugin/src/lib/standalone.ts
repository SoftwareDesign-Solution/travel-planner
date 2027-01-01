/**
 * Exportierte Stände ohne das Monorepo installieren und starten.
 *
 * @remarks
 * Kurse mit Vorlagen unter `tools/workshops/<kurs>/` sehen aus wie ein neu
 * angelegtes Projekt, z. B. mit `create-next-app`: Die Vorlagen ersetzen die
 * gleichnamigen Dateien der App ({@link readTemplates}), und die Werkzeuge aus
 * der Root-`package.json` stehen in der eigenen ({@link createPackageJson}).
 * Die anderen Kurse behalten ihre Dateien samt `tsconfig.base.json`.
 *
 * Alle Stände eines Kurses teilen sich ein `node_modules` im Kurs-Ordner:
 *
 * ```text
 * <out>/<kurs>/package.json, pnpm-workspace.yaml   ← hier einmal pnpm install
 * <out>/<kurs>/main, solution-<N>-<name>, final    ← hier pnpm dev
 * ```
 *
 * Node.js und pnpm finden die Pakete von dort aus auch in den Ständen.
 */

/* Imports */
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';

import type { ExportTarget } from './export';
import type { Report, Stage, WorkshopConfigs } from './types';

import { CONFIG_FOLDER, filterPackageJson, loadWorkshopConfigs, readToolRules } from './config';
import { includedCourses, REPOSITORIES } from './courses';
import { isSolved, parseStage } from './stages';

/* Konstanten */

/** Gemeinsame TypeScript-Einstellungen; im Export liegt die Datei in jedem Stand. */
export const BASE_TSCONFIG = 'tsconfig.base.json';

/** Bleibt beim erneuten Export stehen, weil sie von Hand angelegt wurde. */
const KEEP_FILE = '.env';

const RE_TSCONFIG = /^tsconfig[^/]*\.json$/;
const RE_BASE_REFERENCE = /(["'])(?:\.\.\/)+tsconfig\.base\.json\1/g;

/** Abschnitt `packages:` der `pnpm-workspace.yaml` mit seinen Einträgen. */
const RE_PACKAGES = /^packages:.*\r?\n(?:[ \t]+.*\r?\n)*/m;

/* Interfaces / Types */

/** Pakete mit ihrer Version. */
type Packages = Record<string, string>;

/* Vorlagen */

/** Einstellungen von pnpm; als Vorlage nur in den Workshop-Repositories, nicht im lokalen Export. */
export const WORKSPACE_FILE = 'pnpm-workspace.yaml';

/** Vorlagen des Kurses aus `tools/workshops/<kurs>/` (Pfad im Export → Inhalt). */
export function readTemplates(root: string, course: string): Map<string, string> {
  const folder = join(root, CONFIG_FOLDER, course);
  if (!existsSync(folder)) return new Map();
  return new Map(
    readdirSync(folder, { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) => {
        const file = join(entry.parentPath, entry.name);
        return [relative(folder, file).replaceAll('\\', '/'), readFileSync(file, 'utf8')] as const;
      }),
  );
}

/* package.json */

/**
 * `package.json` eines Stands.
 *
 * @remarks
 * Ohne `devDependencies` in der Konfiguration des Kurses entfällt nur, was
 * anderen Kursen gehört. Sonst entsteht die Datei eines eigenständigen Projekts:
 * Name des Workshop-Repositories, dazu die Werkzeuge mit ihren Versionen aus
 * der Root-`package.json`.
 */
export function createPackageJson(
  root: string,
  text: string,
  course: string,
  stage: Stage,
  configs: WorkshopConfigs,
  report: Report,
): string {
  const filtered = filterPackageJson(text, includedCourses(course), configs);
  const tools = readToolRules(configs, course, report);
  if (!tools) return filtered;

  const app = JSON.parse(filtered) as { devDependencies?: Packages; scripts?: Packages };
  const workspace = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')) as {
    dependencies?: Packages;
    devDependencies?: Packages;
    packageManager?: string;
  };
  const versions: Packages = { ...workspace.dependencies, ...workspace.devDependencies };
  const devDependencies: Packages = { ...app.devDependencies };
  for (const { name, exercise } of tools) {
    if (!versions[name]) {
      report(new Error(`${CONFIG_FOLDER}/${course}.json: „${name}“ fehlt in der package.json im Hauptordner`));
    } else if (!exercise || isSolved(exercise, course, stage)) devDependencies[name] = versions[name];
  }

  const pkg = {
    ...app,
    name: REPOSITORIES[course].split('/')[1],
    scripts: { ...app.scripts, ...configs[course]?.scripts },
    devDependencies: Object.fromEntries(Object.entries(devDependencies).sort(([a], [b]) => (a < b ? -1 : 1))),
    packageManager: workspace.packageManager,
  };
  return `${JSON.stringify(pkg, null, 2)}\n`;
}

/* Migrationen */

/** Verzeichnis der Migrationen von drizzle-kit. */
export const RE_JOURNAL = /(?:^|\/)migrations\/meta\/_journal\.json$/;

/**
 * Kürzt das Verzeichnis der Migrationen auf die des Stands.
 *
 * @remarks
 * Sonst hielte `drizzle-kit generate` noch fehlende Migrationen für vorhanden.
 *
 * @param migrations Namen der vorhandenen SQL-Dateien ohne Endung, z. B. `0000_init`
 * @returns `null`, wenn es in diesem Stand noch keine Migration gibt
 */
export function filterJournal(text: string, migrations: Set<string>): string | null {
  const journal = JSON.parse(text) as { entries: { tag: string }[] };
  const entries = journal.entries.filter(({ tag }) => migrations.has(tag));
  if (entries.length === journal.entries.length) return text;
  return entries.length > 0 ? `${JSON.stringify({ ...journal, entries }, null, 2)}\n` : null;
}

/* TypeScript */

/** Verweist die Datei (relativ zur App) auf die `tsconfig.base.json` des Monorepos? */
export function usesBaseTsconfig(relative: string, content: Buffer | string): boolean {
  return RE_TSCONFIG.test(relative) && content.toString('utf8').search(RE_BASE_REFERENCE) >= 0;
}

/** Lässt eine `tsconfig` auf die Basis im selben Ordner verweisen. */
export function useOwnBaseTsconfig(text: string): string {
  return text.replace(RE_BASE_REFERENCE, `$1./${BASE_TSCONFIG}$1`);
}

/** `tsconfig.base.json` für den Export, ohne die Einstellung nur für das Monorepo. */
export function createBaseTsconfig(root: string): string {
  const config = JSON.parse(readFileSync(join(root, BASE_TSCONFIG), 'utf8')) as {
    compilerOptions?: Record<string, unknown>;
  };
  // Löst Pakete des Monorepos (@travel-planner/…) aus dem Quelltext auf
  delete config.compilerOptions?.customConditions;
  return `${JSON.stringify(config, null, 2)}\n`;
}

/* Stand vorbereiten */

/** Leert den Ordner eines Stands; eine von Hand angelegte `.env` bleibt erhalten. */
export function clearStage(folder: string): void {
  if (!existsSync(folder)) return;
  for (const entry of readdirSync(folder)) {
    if (entry !== KEEP_FILE) rmSync(join(folder, entry), { recursive: true, force: true, maxRetries: 5 });
  }
}

/* Gemeinsame Installation */

/**
 * `pnpm-workspace.yaml` des Kurs-Ordners.
 *
 * @remarks
 * Übernimmt die Einstellungen des Monorepos (erlaubte Build-Skripte, Catalog),
 * aber keine Pakete: Die Stände heißen alle gleich und sollen kein eigenes
 * `node_modules` bekommen.
 */
export function createWorkspaceYaml(text: string): string {
  const own = 'packages: []\n';
  return RE_PACKAGES.test(text) ? text.replace(RE_PACKAGES, own) : own + text;
}

/** Schreibt eine Datei nur bei geändertem Inhalt; `true`, wenn geschrieben wurde. */
function writeIfChanged(file: string, content: string): boolean {
  if (existsSync(file) && readFileSync(file, 'utf8') === content) return false;
  writeFileSync(file, content);
  return true;
}

/**
 * Legt `package.json` und `pnpm-workspace.yaml` in den Kurs-Ordner.
 *
 * @returns `true`, wenn dort (wieder) `pnpm install` nötig ist
 */
export function writeInstallFiles({ root, appRoot }: ExportTarget, course: string, courseDir: string): boolean {
  // Fehler in der Konfiguration meldet schon exportStage
  const configs = loadWorkshopConfigs(root, () => undefined);
  const source = readFileSync(join(root, appRoot, 'package.json'), 'utf8');
  // Vorher: nur die Pakete der App, ohne die Werkzeuge aus der Root-package.json
  // JSON.parse(filterPackageJson(source, includedCourses(course), configs))
  const final = createPackageJson(root, source, course, parseStage('final'), configs, () => undefined);
  const { dependencies, devDependencies } = JSON.parse(final) as {
    dependencies?: Packages;
    devDependencies?: Packages;
  };
  const pkg = {
    name: `workshop-${course}`,
    private: true,
    description: 'Gemeinsame Pakete aller Stände; vom Workshop-Export erzeugt',
    dependencies,
    devDependencies,
  };

  mkdirSync(courseDir, { recursive: true });
  const workspaceFile = join(root, 'pnpm-workspace.yaml');
  const workspace = existsSync(workspaceFile) ? readFileSync(workspaceFile, 'utf8') : '';
  const changed = [
    writeIfChanged(join(courseDir, 'package.json'), `${JSON.stringify(pkg, null, 2)}\n`),
    writeIfChanged(join(courseDir, 'pnpm-workspace.yaml'), createWorkspaceYaml(workspace)),
  ];
  return changed.includes(true) || !existsSync(join(courseDir, 'node_modules'));
}
