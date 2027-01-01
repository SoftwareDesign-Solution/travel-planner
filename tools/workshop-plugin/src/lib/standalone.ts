/**
 * Exportierte Stände ohne das Monorepo installieren und starten.
 *
 * @remarks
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
import { join } from 'node:path';

import type { ExportTarget } from './export';

import { filterPackageJson, loadWorkshopConfigs } from './config';
import { includedCourses } from './courses';

/* Konstanten */

/** Gemeinsame TypeScript-Einstellungen; im Export liegt die Datei in jedem Stand. */
export const BASE_TSCONFIG = 'tsconfig.base.json';

/** Bleibt beim erneuten Export stehen, weil sie von Hand angelegt wurde. */
const KEEP_FILE = '.env';

const RE_TSCONFIG = /^tsconfig[^/]*\.json$/;
const RE_BASE_REFERENCE = /(["'])(?:\.\.\/)+tsconfig\.base\.json\1/g;

/** Abschnitt `packages:` der `pnpm-workspace.yaml` mit seinen Einträgen. */
const RE_PACKAGES = /^packages:.*\r?\n(?:[ \t]+.*\r?\n)*/m;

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
  const { dependencies, devDependencies } = JSON.parse(filterPackageJson(source, includedCourses(course), configs)) as {
    dependencies?: Record<string, string>;
    devDependencies?: Record<string, string>;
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
