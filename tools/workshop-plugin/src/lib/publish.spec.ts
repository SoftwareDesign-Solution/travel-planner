/**
 * Tests für das Übertragen der Stände ins Workshop-Repository.
 *
 * @remarks
 * Die Abläufe laufen mit echtem Git gegen ein leeres Repository im Temp-Ordner;
 * GitHub wird nicht angesprochen.
 */

/* Imports */
import { output } from '@nx/devkit';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import { DEFAULT_COURSES, REPOSITORIES } from './courses';
import { findProblems, normalizeUrl, planPush, runPublish, toRemoteUrl } from './publish';

/* Testdaten */

const APP = 'apps/travel-planner-react';

/** Datei mit zwei Aufgaben; `count` begrenzt die Anzahl. */
function createSource(count = 2): string {
  return [1, 2]
    .slice(0, count)
    .flatMap((n) => [
      `/** @exercise-begin react-basics/0${n} Aufgabe ${n} */`,
      '/** @solution-start */',
      `export const value${n} = 'solution';`,
      '/** @solution-end */',
      '/** @exercise-starter',
      `export const value${n} = 'todo';`,
      '*/',
      '/** @exercise-end */',
    ])
    .join('\n');
}

let temp: string;
let root: string;
let remote: string;

function git(cwd: string, ...args: string[]): string {
  return execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
}

function write(file: string, content: string): void {
  const path = join(root, file);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, content);
}

function commit(): void {
  git(root, 'add', '--all');
  git(root, 'commit', '--quiet', '-m', 'test');
}

function publish(options: { push?: boolean; repository?: string; tag?: string } = {}): boolean {
  return runPublish({ root, appRoot: APP }, { course: 'react-basics', repository: remote, out: join(temp, 'out'), ...options });
}

/* Tests */

describe('Adressen', () => {
  it('kennt für jeden Kurs ein Repository', () => {
    expect(Object.keys(REPOSITORIES).sort()).toEqual(Object.values(DEFAULT_COURSES).flat().sort());
  });

  it('ergänzt GitHub nur bei <owner>/<name>', () => {
    expect(toRemoteUrl('org/repo')).toBe('https://github.com/org/repo.git');
    expect(toRemoteUrl('git@github.com:org/repo.git')).toBe('git@github.com:org/repo.git');
  });

  it('erkennt dasselbe Repository in jeder Schreibweise', () => {
    for (const url of ['https://github.com/Org/Repo.git', 'https://user@github.com/org/repo/', 'git@github.com:org/repo.git', 'ssh://git@github.com/org/repo']) {
      expect(normalizeUrl(url)).toBe('github.com/org/repo');
    }
  });
});

describe('planPush', () => {
  it('überschreibt, ergänzt und löscht nur main und solution-*', () => {
    const plan = planPush(
      [{ name: 'main', sha: 'a1' }, { name: 'solution-1-neu', sha: 'a2' }],
      new Map([['refs/heads/main', 'b1'], ['refs/heads/solution-1-alt', 'b2'], ['refs/heads/notizen', 'b3'], ['refs/tags/2026-01-01', 'b4']]),
      '2027-01-20',
    );

    expect(plan.refspecs).toEqual([
      'refs/heads/main:refs/heads/main',
      'refs/heads/solution-1-neu:refs/heads/solution-1-neu',
      ':refs/heads/solution-1-alt',
      'refs/tags/2027-01-20:refs/tags/2027-01-20',
    ]);
    expect(plan.leases).toEqual([
      '--force-with-lease=refs/heads/main:b1',
      '--force-with-lease=refs/heads/solution-1-neu:',
      '--force-with-lease=refs/heads/solution-1-alt:b2',
    ]);
  });
});

describe('runPublish', () => {
  // Git startet viele Prozesse, unter Windows dauert das
  vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    // Vorher: vi.spyOn(console, 'error').mockImplementation(() => undefined);
    for (const method of ['error', 'note', 'success'] as const) vi.spyOn(output, method).mockImplementation(() => undefined);
    for (const role of ['AUTHOR', 'COMMITTER']) {
      vi.stubEnv(`GIT_${role}_NAME`, 'Test');
      vi.stubEnv(`GIT_${role}_EMAIL`, 'test@example.com');
    }

    temp = mkdtempSync(join(tmpdir(), 'workshop-publish-'));
    root = join(temp, 'workspace');
    remote = join(temp, 'remote.git');
    mkdirSync(root);
    git(temp, 'init', '--quiet', '--bare', remote);
    git(root, 'init', '--quiet');
    write(`${APP}/package.json`, '{ "name": "app" }');
    write(`${APP}/src/main.ts`, createSource());
    commit();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
    rmSync(temp, { recursive: true, force: true, maxRetries: 5 });
  });

  it('überträgt im Probelauf nichts', () => {
    expect(publish()).toBe(true);
    expect(git(remote, 'for-each-ref')).toBe('');
  });

  it('überträgt aufeinander aufbauende Stände und den Termin-Tag', () => {
    expect(publish({ push: true, tag: '2027-01-20' })).toBe(true);

    expect(git(remote, 'for-each-ref', '--format=%(refname:short)').split('\n')).toEqual([
      'main', 'solution-1-aufgabe-1', 'solution-2-aufgabe-2', '2027-01-20',
    ]);
    expect(git(remote, 'show', 'main:src/main.ts')).not.toContain('solution');
    expect(git(remote, 'show', 'solution-2-aufgabe-2:src/main.ts')).not.toContain('todo');
    // Der Unterschied zweier Stände ist genau eine Aufgabe
    expect(git(remote, 'diff', '--numstat', 'solution-1-aufgabe-1', 'solution-2-aufgabe-2')).toBe('1\t1\tsrc/main.ts');
    expect(git(remote, 'rev-parse', '2027-01-20')).toBe(git(remote, 'rev-parse', 'solution-2-aufgabe-2'));
  });

  it('ersetzt beim nächsten Termin die Branches und behält den alten Tag', () => {
    publish({ push: true, tag: '2027-01-20' });
    const old = git(remote, 'rev-parse', '2027-01-20');
    write(`${APP}/src/main.ts`, createSource(1));
    commit();

    expect(publish({ push: true, tag: '2027-02-20' })).toBe(true);
    expect(git(remote, 'for-each-ref', '--format=%(refname:short)', 'refs/heads').split('\n')).toEqual(['main', 'solution-1-aufgabe-1']);
    expect(git(remote, 'rev-parse', '2027-01-20')).toBe(old);
  });

  it('verlangt einen gültigen, neuen Termin', () => {
    expect(publish({ push: true })).toBe(false);
    expect(publish({ push: true, tag: '20.01.2027' })).toBe(false);
    expect(publish({ push: true, tag: '2027-01-20' })).toBe(true);
    expect(publish({ push: true, tag: '2027-01-20' })).toBe(false);
  });

  it('bricht bei nicht committeten Dateien der App ab, nicht bei anderen', () => {
    write('apps/andere-app/neu.ts', '');
    expect(publish()).toBe(true);
    write(`${APP}/app.zip`, '');
    expect(publish({ push: true, tag: '2027-01-20' })).toBe(false);
    expect(git(remote, 'for-each-ref')).toBe('');
  });

  it('bricht ohne Aufgaben ab', () => {
    write(`${APP}/src/main.ts`, 'export const value = 1;');
    commit();
    expect(publish({ push: true, tag: '2027-01-20' })).toBe(false);
  });

  it('überschreibt nie das Referenz-Repository', () => {
    git(root, 'remote', 'add', 'origin', remote);
    expect(publish({ push: true, tag: '2027-01-20' })).toBe(false);
    expect(git(remote, 'for-each-ref')).toBe('');
  });

  it('meldet ein fehlendes Workshop-Repository', () => {
    expect(publish({ push: true, tag: '2027-01-20', repository: join(temp, 'fehlt.git') })).toBe(false);
  });

  it('findet Zugangsdaten, Marker und Verweise auf den Workspace', () => {
    write('export/.env', '');
    write('export/.env.example', '');
    write('export/README.md', '<!-- @workshop-begin react-basics -->');
    write('export/package.json', '{ "dependencies": { "vue": "catalog:" } }');
    write('export/tsconfig.json', '{ "extends": "../../tsconfig.base.json" }');
    write('export/vite.config.mts', "// import { nxReadySignal } from '@nx/vite';");

    const problems = findProblems(join(root, 'export')).join('\n');
    expect(problems).toContain('.env: darf nicht');
    expect(problems).not.toContain('.env.example');
    expect(problems).toContain('README.md: enthält noch');
    expect(problems).toContain('„catalog:“');
    expect(problems).toContain('tsconfig.json: verweist noch');
    expect(problems).not.toContain('vite.config.mts');
  });
});
