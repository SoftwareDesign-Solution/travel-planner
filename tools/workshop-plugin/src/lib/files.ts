/**
 * Dateien eines Projekts aus Git lesen.
 */

/* Imports */
import { execFileSync } from 'node:child_process';
// Vorher: Default-Import (beim Übersetzen nach CommonJS ohne esModuleInterop undefined)
// import fs from 'node:fs';
import { existsSync, readFileSync } from 'node:fs';
// import path from 'node:path';
import { join } from 'node:path';

import type { GitFile } from './types';

/* Konstanten */

const MAX_BUFFER = 64 * 1024 * 1024;

/* Funktionen */

/**
 * Dateien eines Projekts aus Git (berücksichtigt `.gitignore`).
 *
 * @remarks
 * Inhalt aus dem Arbeitsstand, damit nicht committete Marker sofort testbar
 * sind. Ausnahme: Dateien mit `skip-worktree` (z. B. `mock-api/data.json` mit
 * dem eigenen Testkonto) kommen aus dem letzten Commit.
 *
 * @param root Workspace-Root
 * @param projectRoot Projektordner relativ zum Root, z. B. `apps/travel-planner-nuxt`
 */
export function listProjectFiles(root: string, projectRoot: string): GitFile[] {
  const output = execFileSync(
    'git',
    ['ls-files', '-v', '-z', '--cached', '--others', '--exclude-standard', projectRoot],
    { cwd: root, encoding: 'utf8', maxBuffer: MAX_BUFFER },
  );
  return output
    .split('\0')
    .filter(Boolean)
    .map((entry) => {
      // `git ls-files -v`: Kennbuchstabe, Leerzeichen, Pfad (unversionierte Dateien: „?“)
      const flag = entry[0];
      const file = entry.slice(2);
      return { file, skipWorktree: flag === 'S' };
    })
    .filter(({ file }) => existsSync(join(root, file)));
}

/** Inhalt einer Datei aus {@link listProjectFiles}. */
export function readProjectFile(root: string, { file, skipWorktree }: GitFile): Buffer {
  if (skipWorktree) return execFileSync('git', ['show', `HEAD:${file}`], { cwd: root, maxBuffer: MAX_BUFFER });
  return readFileSync(join(root, file));
}
