/**
 * Lokales Nx-Plugin – Workshop-Targets für die Apps des Travel Planners.
 *
 * @remarks
 * Hängt jeder App mit Kursen die Targets `export-check` und `export-<kurs>` an.
 * Die Targets rufen vorerst das Export-Skript `tools/export-workshop.mjs` über
 * `nx:run-commands` auf; später übernimmt der Executor `export` dieses Plugins.
 *
 * Die E2E-Projekte einer App findet das Plugin über deren
 * `nx.implicitDependencies` und gibt sie dem Skript in der Umgebungsvariable
 * `WORKSHOP_WITH` mit (kommagetrennte Ordnernamen unter `apps/`). Das Skript
 * ignoriert sie, bis es Nachbarprojekte unterstützt.
 *
 * Registrierung in `nx.json`:
 *
 * ```json
 * { "plugin": "@travel-planner/workshop-plugin" }
 * ```
 *
 * Aufruf (weitere Optionen werden an das Skript angehängt):
 *
 * ```bash
 * pnpm exec nx run @travel-planner/travel-planner-nuxt:export-check
 * pnpm exec nx run @travel-planner/travel-planner-nuxt:export-nuxt --stage main
 * pnpm exec nx run-many -t export-check
 * ```
 */

/* Imports */
import type { CreateNodes, CreateNodesResult, TargetConfiguration } from '@nx/devkit';
import { readFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path/posix';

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

/**
 * Kurse je App (Ordnername unter `apps/`).
 *
 * @remarks
 * Entspricht `COURSES` im Export-Skript. In `nx.json` über die Option
 * `courses` überschreibbar.
 */
export const DEFAULT_COURSES: Record<string, string[]> = {
  'travel-planner-react': ['react-basics', 'react-advanced', 'storybook-react'],
  'travel-planner-vue': ['vue-basics', 'vue-advanced'],
  'travel-planner-next': ['next'],
  'travel-planner-nuxt': ['nuxt'],
};

/** Export-Skript, relativ zum Workspace-Root. */
const EXPORT_SCRIPT = 'tools/export-workshop.mjs';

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

/** Targets einer App: `export-check` und je Kurs `export-<kurs>`. */
function createTargets(courses: string[], e2eProjects: string[]): Record<string, TargetConfiguration> {
  const env = { WORKSHOP_WITH: e2eProjects.join(',') };
  const inputs = [
    '{projectRoot}/**/*',
    ...e2eProjects.map((project) => `{workspaceRoot}/apps/${project}/**/*`),
    `{workspaceRoot}/${EXPORT_SCRIPT}`,
    '{workspaceRoot}/tools/workshop-*.json',
    ...courses.map((course) => `{workspaceRoot}/labs/${course}/**/*`),
  ];

  const targets: Record<string, TargetConfiguration> = {
    'export-check': {
      executor: 'nx:run-commands',
      cache: true,
      inputs,
      outputs: [],
      options: {
        cwd: '{workspaceRoot}',
        env,
        commands: courses.map((course) => `node ${EXPORT_SCRIPT} --course ${course} --check`),
        parallel: false,
      },
      metadata: {
        description: `Workshop-Marker prüfen (${courses.join(', ')})`,
        technologies: ['workshop'],
      },
    },
  };

  for (const course of courses) {
    targets[`export-${course}`] = {
      executor: 'nx:run-commands',
      cache: false,
      options: {
        cwd: '{workspaceRoot}',
        env,
        command: `node ${EXPORT_SCRIPT} --course ${course}`,
        forwardAllArgs: true,
      },
      metadata: {
        description: `Workshop „${course}“ exportieren (z. B. --stage main, --stages all, --out <ordner>)`,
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
