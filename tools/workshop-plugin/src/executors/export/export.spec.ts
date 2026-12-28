/**
 * Tests für den Executor `export`.
 */

/* Imports */
import type { ExecutorContext } from '@nx/devkit';

import { runExport } from '../../lib/export';
import executor, { findAppRoot, findE2eProjects } from './export';

vi.mock('../../lib/export', () => ({ runExport: vi.fn() }));

/* Testdaten */

/** Kontext mit App, zugehörigem E2E-Projekt und einem fremden Projekt. */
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
    projectsConfigurations: { projects: { app: { root: 'apps/travel-planner-nuxt' } }, version: 2 },
    nxJsonConfiguration: {},
  };
}

/* Tests */

describe('Export Executor', () => {
  beforeEach(() => {
    vi.mocked(runExport).mockReset();
  });

  it('liest den Projektordner der App', () => {
    expect(findAppRoot(createContext())).toBe('apps/travel-planner-nuxt');
  });

  it('findet nur E2E-Projekte mit impliziter Abhängigkeit auf die App', () => {
    expect(findE2eProjects(createContext())).toEqual(['travel-planner-nuxt-e2e']);
  });

  it('exportiert je Kurs mit den übrigen Optionen', async () => {
    vi.mocked(runExport).mockReturnValue(true);

    const output = await executor({ courses: ['react-basics', 'react-advanced'], stage: 'main', out: 'D:/Playground' }, createContext());

    expect(output.success).toBe(true);
    expect(runExport).toHaveBeenCalledTimes(2);
    expect(runExport).toHaveBeenLastCalledWith(
      { root: '/workspace', appRoot: 'apps/travel-planner-nuxt' },
      { course: 'react-advanced', stage: 'main', out: 'D:/Playground' },
    );
  });

  it('bricht beim ersten Fehler ab', async () => {
    vi.mocked(runExport).mockReturnValue(false);

    const output = await executor({ courses: ['react-basics', 'react-advanced'], check: true }, createContext());

    expect(output.success).toBe(false);
    expect(runExport).toHaveBeenCalledTimes(1);
  });

  it('meldet einen fehlenden Projektordner', async () => {
    const context = { ...createContext(), projectName: 'unbekannt' };

    expect((await executor({ courses: ['nuxt'] }, context)).success).toBe(false);
    expect(runExport).not.toHaveBeenCalled();
  });
});
