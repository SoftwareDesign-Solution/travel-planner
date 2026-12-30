/**
 * Executor `export` – Workshop-Stände einer App erzeugen oder deren Marker prüfen.
 *
 * @remarks
 * Ruft die Export-Logik aus `src/lib/export.ts` je Kurs direkt auf. Die
 * Optionen liest Nx anhand von `schema.json` ein. Den Projektordner der App
 * nimmt der Executor aus der Projektkonfiguration.
 *
 * Die E2E-Projekte der App (implizite Abhängigkeiten auf die App) ermittelt
 * {@link findE2eProjects}; der Export übernimmt sie in einem späteren Schritt.
 */

/* Imports */
import type { ExecutorContext, PromiseExecutor } from '@nx/devkit';

import { basename } from 'node:path';

import type { ExportExecutorSchema } from './schema';

import { runExport } from '../../lib/export';
import { logErrors } from '../../lib/log';

/* Hilfsfunktionen */

/** Projektordner der App relativ zum Workspace-Root, z. B. `apps/travel-planner-nuxt`. */
export function findAppRoot(context: ExecutorContext): string | null {
  const name = context.projectName;
  if (!name) return null;
  return context.projectsConfigurations.projects[name]?.root ?? context.projectGraph.nodes[name]?.data.root ?? null;
}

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

// Vorher: Skript tools/export-workshop.mjs je Kurs als eigenen Node-Prozess starten
// export function buildArgs(course: string, options: ExportExecutorSchema): string[] {
//   const args = ['--course', course];
//   if (options.check) return [...args, '--check'];
//   if (options.list) return [...args, '--list'];
//   if (options.stages) args.push('--stages', options.stages);
//   else if (options.stage) args.push('--stage', options.stage);
//   if (options.subtasks) args.push('--subtasks');
//   if (options.out) args.push('--out', options.out);
//   return args;
// }

/* Executor */

const runExecutor: PromiseExecutor<ExportExecutorSchema> = async (options, context) => {
  const appRoot = findAppRoot(context);
  if (!appRoot) {
    // Vorher: console.error(`Projektordner von „${context.projectName ?? '?'}“ nicht gefunden.`);
    logErrors(`Projektordner von „${context.projectName ?? '?'}“ nicht gefunden`);
    return { success: false };
  }

  // Vorher: spawnSync(process.execPath, [script, ...buildArgs(course, options)], { cwd: context.root, env, stdio: 'inherit' })
  const { courses, ...runOptions } = options;
  for (const course of courses) {
    if (!runExport({ root: context.root, appRoot }, { ...runOptions, course })) return { success: false };
  }
  return { success: true };
};

export default runExecutor;
