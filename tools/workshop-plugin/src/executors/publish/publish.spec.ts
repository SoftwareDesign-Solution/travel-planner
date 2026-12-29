/**
 * Tests für den Executor `publish`.
 */

/* Imports */
import type { ExecutorContext } from '@nx/devkit';

import { runPublish } from '../../lib/publish';
import executor from './publish';

vi.mock('../../lib/publish', () => ({ runPublish: vi.fn() }));

/* Testdaten */

const context: ExecutorContext = {
  root: '/workspace',
  cwd: '/workspace',
  isVerbose: false,
  projectName: 'app',
  projectGraph: { nodes: {}, dependencies: {} },
  projectsConfigurations: { projects: { app: { root: 'apps/travel-planner-nuxt' } }, version: 2 },
  nxJsonConfiguration: {},
};

/* Tests */

describe('Publish Executor', () => {
  beforeEach(() => {
    vi.mocked(runPublish).mockReset();
  });

  it('gibt App und Optionen weiter', async () => {
    vi.mocked(runPublish).mockReturnValue(true);
    const options = { course: 'nuxt', push: true, tag: '2027-01-20' };

    expect(await executor(options, context)).toEqual({ success: true });
    expect(runPublish).toHaveBeenCalledWith({ root: '/workspace', appRoot: 'apps/travel-planner-nuxt' }, options);
  });

  it('meldet einen fehlenden Projektordner', async () => {
    expect(await executor({ course: 'nuxt' }, { ...context, projectName: 'unbekannt' })).toEqual({ success: false });
    expect(runPublish).not.toHaveBeenCalled();
  });
});
