/**
 * Executor `export` – Workshop-Stände einer App erzeugen oder deren Marker prüfen.
 *
 * @remarks
 * Ruft vorerst das Export-Skript `tools/export-workshop.mjs` je Kurs auf. Die
 * Optionen liest Nx anhand von `schema.json` ein; der Executor gibt sie als
 * `--option wert` weiter. Die E2E-Projekte der App ermittelt er aus dem
 * Projektgraphen (implizite Abhängigkeiten auf die App) und reicht sie in der
 * Umgebungsvariable `WORKSHOP_WITH` an das Skript (Ordnernamen unter `apps/`).
 *
 * Sobald die Marker-Logik als Modul vorliegt, ruft der Executor sie direkt auf
 * statt über einen eigenen Node-Prozess.
 */

/* Imports */
import type { ExecutorContext, PromiseExecutor } from '@nx/devkit';
import { spawnSync } from 'node:child_process';
import { basename, join } from 'node:path';

import type { ExportExecutorSchema } from './schema';

/* Konstanten */

/** Export-Skript, relativ zum Workspace-Root. */
const EXPORT_SCRIPT = 'tools/export-workshop.mjs';

/* Hilfsfunktionen */

/**
 * Ordnernamen der E2E-Projekte einer App.
 *
 * @remarks
 * Ein E2E-Projekt führt die App in `implicitDependencies`; im Projektgraphen
 * ist das eine Kante vom Typ `implicit` auf die App.
 */
export function findE2eProjects(context: ExecutorContext): string[] {
  const app = context.projectName;
  if (!app) return [];
  return Object.entries(context.projectGraph.dependencies)
    .filter(([, edges]) => edges.some((edge) => edge.target === app && edge.type === 'implicit'))
    .map(([source]) => context.projectGraph.nodes[source]?.data.root)
    .filter((root): root is string => Boolean(root))
    .map((root) => basename(root));
}

/** Kommandozeilen-Argumente des Skripts für einen Kurs. */
export function buildArgs(course: string, options: ExportExecutorSchema): string[] {
  const args = ['--course', course];
  if (options.check) return [...args, '--check'];
  if (options.list) return [...args, '--list'];
  if (options.stages) args.push('--stages', options.stages);
  else if (options.stage) args.push('--stage', options.stage);
  if (options.subtasks) args.push('--subtasks');
  if (options.out) args.push('--out', options.out);
  return args;
}

/* Executor */

const runExecutor: PromiseExecutor<ExportExecutorSchema> = async (options, context) => {
  const script = join(context.root, EXPORT_SCRIPT);
  const env = { ...process.env, WORKSHOP_WITH: findE2eProjects(context).join(',') };

  for (const course of options.courses) {
    const result = spawnSync(process.execPath, [script, ...buildArgs(course, options)], {
      cwd: context.root,
      env,
      stdio: 'inherit',
    });
    if (result.status !== 0) return { success: false };
  }
  return { success: true };
};

export default runExecutor;
