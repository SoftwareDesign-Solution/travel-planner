/**
 * Tests für den Executor `export`.
 */

/* Imports */
import type { ExecutorContext } from '@nx/devkit';
import { spawnSync } from 'node:child_process';

import executor, { buildArgs, findE2eProjects } from './export';

vi.mock('node:child_process', () => ({ spawnSync: vi.fn() }));

/* Testdaten */

/** Kontext mit App und zugehörigem E2E-Projekt. */
function createContext(): ExecutorContext {
  return {
    root: '/workspace',
    cwd: '/workspace',
    isVerbose: false,
    projectName: 'app',
    projectGraph: {
      nodes: {
        app: { name: 'app', type: 'app', data: { root: 'apps/travel-planner-nuxt' } },
        'app-e2e': { name: 'app-e2e', type: 'e2e', data: { root: 'apps/travel-planner-nuxt-e2e' } },
        other: { name: 'other', type: 'app', data: { root: 'apps/travel-planner-next' } },
      },
      dependencies: {
        app: [],
        'app-e2e': [{ source: 'app-e2e', target: 'app', type: 'implicit' }],
        other: [{ source: 'other', target: 'app', type: 'static' }],
      },
    },
    projectsConfigurations: { projects: {}, version: 2 },
    nxJsonConfiguration: {},
  };
}

/* Tests */

describe('Export Executor', () => {
  beforeEach(() => {
    vi.mocked(spawnSync).mockReset();
  });

  it('findet nur E2E-Projekte mit impliziter Abhängigkeit auf die App', () => {
    expect(findE2eProjects(createContext())).toEqual(['travel-planner-nuxt-e2e']);
  });

  it('baut die Argumente für einen Export', () => {
    expect(buildArgs('nuxt', { courses: ['nuxt'], stage: 'main', out: 'D:/Playground' })).toEqual([
      '--course', 'nuxt', '--stage', 'main', '--out', 'D:/Playground',
    ]);
  });

  it('bevorzugt stages=all vor stage', () => {
    expect(buildArgs('nuxt', { courses: ['nuxt'], stages: 'all', stage: 'main' })).toEqual([
      '--course', 'nuxt', '--stages', 'all',
    ]);
  });

  it('prüft je Kurs und reicht die E2E-Projekte weiter', async () => {
    vi.mocked(spawnSync).mockReturnValue({ status: 0 } as ReturnType<typeof spawnSync>);

    const output = await executor({ courses: ['react-basics', 'react-advanced'], check: true }, createContext());

    expect(output.success).toBe(true);
    expect(spawnSync).toHaveBeenCalledTimes(2);
    const [, args, spawnOptions] = vi.mocked(spawnSync).mock.calls[1];
    expect(args).toEqual([expect.stringContaining('export-workshop.mjs'), '--course', 'react-advanced', '--check']);
    expect(spawnOptions?.env?.WORKSHOP_WITH).toBe('travel-planner-nuxt-e2e');
  });

  it('bricht beim ersten Fehler ab', async () => {
    vi.mocked(spawnSync).mockReturnValue({ status: 1 } as ReturnType<typeof spawnSync>);

    const output = await executor({ courses: ['react-basics', 'react-advanced'], check: true }, createContext());

    expect(output.success).toBe(false);
    expect(spawnSync).toHaveBeenCalledTimes(1);
  });
});
