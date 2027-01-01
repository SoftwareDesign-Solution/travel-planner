/**
 * Lokales Nx-Plugin – Workshop-Targets für die Apps des Travel Planners.
 *
 * @remarks
 * Hängt jeder App mit Kursen die Targets `export-check`, `export-<kurs>` und
 * `publish-<kurs>` an. Die ersten beiden nutzen den Executor `export` dieses
 * Plugins (`src/executors/export/export.ts`), `publish-<kurs>` den Executor
 * `publish` (`src/executors/publish/publish.ts`), der die Stände ins
 * Workshop-Repository auf GitHub überträgt. Die Logik liegt in `src/lib/`.
 *
 * Die E2E-Projekte einer App findet das Plugin über deren
 * `nx.implicitDependencies`; sie gehören zu den Cache-Eingaben von
 * `export-check`, weil der Export ihre Dateien übernimmt.
 *
 * Registrierung in `nx.json`:
 *
 * ```json
 * { "plugin": "@travel-planner/workshop-plugin" }
 * ```
 *
 * Aufruf (Optionen siehe `schema.json` des jeweiligen Executors):
 *
 * ```bash
 * pnpm exec nx run @travel-planner/travel-planner-nuxt:export-check
 * pnpm exec nx run @travel-planner/travel-planner-nuxt:export-nuxt --stage main
 * pnpm exec nx run @travel-planner/travel-planner-nuxt:export-nuxt --stages all --out D:/Playground
 * pnpm exec nx run-many -t export-check
 * pnpm exec nx run @travel-planner/travel-planner-nuxt:publish-nuxt --tag 2027-01-20
 * pnpm exec nx run @travel-planner/travel-planner-nuxt:publish-nuxt --tag 2027-01-20 --push
 * ```
 */

/* Imports */
import type { CreateNodes, CreateNodesResult, TargetConfiguration } from '@nx/devkit';

import { readFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path/posix';

import { DEFAULT_COURSES } from './lib/courses';

/* Interfaces / Types */

/** Optionen des Plugins in `nx.json`. */
export interface WorkshopPluginOptions {
  /** Kurse je App-Ordner unter `apps/`; ohne Angabe gilt {@link DEFAULT_COURSES}. */
  courses?: Record<string, string[]>;
}

/** Ausschnitt einer `package.json`, den das Plugin liest. */
interface PackageJson {
  name?: string;
  nx?: { implicitDependencies?: string[] };
}

/* Konstanten */

// Vorher: Kurse je App hier im Plugin (jetzt in src/lib/courses.ts, gemeinsam mit dem Export)
// export const DEFAULT_COURSES: Record<string, string[]> = { 'travel-planner-react': [...], … };
export { DEFAULT_COURSES };

// Vorher: Export-Skript als Cache-Eingabe
// const EXPORT_SCRIPT = 'tools/export-workshop.mjs';

/** Executor für den Export der Stände. */
const EXPORT_EXECUTOR = '@travel-planner/workshop-plugin:export';

/** Executor für das Übertragen der Stände nach GitHub. */
const PUBLISH_EXECUTOR = '@travel-planner/workshop-plugin:publish';

/* Hilfsfunktionen */

/** Liest eine `package.json`; bei Fehlern `null`. */
function readPackageJson(file: string): PackageJson | null {
  try {
    return JSON.parse(readFileSync(file, 'utf8')) as PackageJson;
  } catch {
    return null;
  }
}

/**
 * Ordnet jeder App ihre E2E-Projekte zu.
 *
 * @remarks
 * Ein Projekt gilt als E2E-Projekt einer App, wenn es deren Paketnamen in
 * `nx.implicitDependencies` führt (so legt Nx die E2E-Projekte an).
 *
 * @returns Paketname der App → Ordnernamen der E2E-Projekte
 */
function findE2eProjects(packageFiles: readonly string[], workspaceRoot: string): Map<string, string[]> {
  const byApp = new Map<string, string[]>();
  for (const file of packageFiles) {
    const pkg = readPackageJson(join(workspaceRoot, file));
    const folder = basename(dirname(file));
    for (const dependency of pkg?.nx?.implicitDependencies ?? []) {
      byApp.set(dependency, [...(byApp.get(dependency) ?? []), folder]);
    }
  }
  return byApp;
}

/** Targets einer App: `export-check` und je Kurs `export-<kurs>` und `publish-<kurs>`. */
function createTargets(courses: string[], e2eProjects: string[]): Record<string, TargetConfiguration> {
  const inputs = [
    '{projectRoot}/**/*',
    ...e2eProjects.map((project) => `{workspaceRoot}/apps/${project}/**/*`),
    '{workspaceRoot}/tools/workshop-plugin/src/**/*',
    // Vorher: '{workspaceRoot}/tools/workshop-*.json',
    '{workspaceRoot}/tools/workshops/**/*',
    '{workspaceRoot}/package.json',
    ...courses.map((course) => `{workspaceRoot}/labs/${course}/**/*`),
  ];

  // Vorher: Skript direkt über nx:run-commands aufrufen
  // const env = { WORKSHOP_WITH: e2eProjects.join(',') };
  // 'export-check': { executor: 'nx:run-commands', …, options: { cwd: '{workspaceRoot}', env,
  // commands: courses.map((course) => `node ${EXPORT_SCRIPT} --course ${course} --check`), parallel: false } }
  // `export-${course}`: { executor: 'nx:run-commands', …, options: { cwd: '{workspaceRoot}', env,
  // command: `node ${EXPORT_SCRIPT} --course ${course}`, forwardAllArgs: true } }

  const targets: Record<string, TargetConfiguration> = {
    'export-check': {
      executor: EXPORT_EXECUTOR,
      cache: true,
      inputs,
      outputs: [],
      options: { courses, check: true },
      metadata: {
        description: `Workshop-Marker prüfen (${courses.join(', ')})`,
        technologies: ['workshop'],
      },
    },
  };

  for (const course of courses) {
    targets[`export-${course}`] = {
      executor: EXPORT_EXECUTOR,
      cache: false,
      options: { courses: [course] },
      metadata: {
        description: `Workshop „${course}“ exportieren (z. B. --stage main, --stages all, --out <ordner>)`,
        technologies: ['workshop'],
      },
    };
    targets[`publish-${course}`] = {
      executor: PUBLISH_EXECUTOR,
      cache: false,
      options: { course },
      metadata: {
        description: `Workshop „${course}“ nach GitHub übertragen (Probelauf; mit --tag <JJJJ-MM-TT> --push wirklich)`,
        technologies: ['workshop'],
      },
    };
  }
  return targets;
}

/* Plugin */

/**
 * Inferenz der Workshop-Targets.
 *
 * @remarks
 * Nx 24 übergibt alle passenden Dateien auf einmal; so lassen sich die
 * E2E-Projekte den Apps zuordnen, bevor die Targets entstehen.
 */
export const createNodes: CreateNodes<WorkshopPluginOptions> = [
  'apps/*/package.json',
  (packageFiles, options, context) => {
    const coursesByApp = options?.courses ?? DEFAULT_COURSES;
    const e2eByApp = findE2eProjects(packageFiles, context.workspaceRoot);

    return packageFiles.flatMap((file) => {
      const root = dirname(file);
      const courses = coursesByApp[basename(root)];
      if (!courses?.length) return [];

      const pkg = readPackageJson(join(context.workspaceRoot, file));
      const e2eProjects = e2eByApp.get(pkg?.name ?? '') ?? [];
      const result: CreateNodesResult = {
        projects: { [root]: { targets: createTargets(courses, e2eProjects) } },
      };
      return [[file, result] as const];
    });
  },
];
