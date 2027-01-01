/**
 * Tests für eigenständige Projekte: Vorlagen, Werkzeuge, Dateien je Aufgabe.
 */

/* Imports */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import { exportStage } from './export';
import { parseStage } from './stages';
import { filterJournal } from './standalone';

/* Testdaten */

const appRoot = 'apps/travel-planner-next';
const MIGRATIONS = 'src/db/migrations';
const JOURNAL = JSON.stringify({ version: '7', entries: [{ idx: 0, tag: '0000_init' }, { idx: 1, tag: '0001_trips' }] });
const CONFIG = {
  remove: ['.swcrc'],
  from: {
    'next/06.1': ['docker-compose.yaml'],
    'next/07': [`${MIGRATIONS}/0000_*`],
    'next/17': [`${MIGRATIONS}/0001_*`],
  },
  devDependencies: { main: ['typescript'], 'next/24': ['jsdom'] },
  scripts: { typecheck: 'tsc --noEmit' },
};

let root: string;

function write(file: string, text: string): void {
  const path = join(root, file);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, text);
}

const writeConfig = (config: object) => write('tools/workshops/next.json', JSON.stringify(config));

function run(stage: string, options: { sharedInstall?: boolean } = {}) {
  const outDir = join(root, 'dist', stage);
  const { errors } = exportStage({ root, appRoot }, 'next', parseStage(stage), { outDir, write: true, ...options });
  return {
    errors,
    exists: (file: string) => existsSync(join(outDir, file)),
    read: (file: string) => readFileSync(join(outDir, file), 'utf8'),
  };
}

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'workshop-project-'));
  execFileSync('git', ['init', '--quiet'], { cwd: root });
  write(
    'package.json',
    '{ "packageManager": "pnpm@11.21.0", "devDependencies": { "typescript": "6", "jsdom": "27", "nx": "24" } }',
  );
  write(
    `${appRoot}/package.json`,
    '{ "name": "@travel-planner/next", "scripts": { "dev": "next dev", "typecheck": "tsc -p x" }, "devDependencies": { "postcss": "8" } }',
  );
  write(`${appRoot}/.swcrc`, '{}');
  write(`${appRoot}/tsconfig.json`, '{ "extends": "../../tsconfig.base.json" }');
  write(`${appRoot}/docker-compose.yaml`, 'services: {}\n');
  write(`${appRoot}/${MIGRATIONS}/0000_init.sql`, 'select 1;');
  write(`${appRoot}/${MIGRATIONS}/0001_trips.sql`, 'select 2;');
  write(`${appRoot}/${MIGRATIONS}/meta/_journal.json`, JOURNAL);
  write('tools/workshops/next/tsconfig.json', '{ "strict": true }');
  write('tools/workshops/next/pnpm-workspace.yaml', 'allowBuilds: {}\n');
  write(
    'tools/workshops/next/vitest.config.mts',
    '/** @exercise-begin next/24.1 Tests */\n/** @solution-start */\nconst setup = 1;\n/** @solution-end */\n/** @exercise-end */\nconst a = 1;\n',
  );
  writeConfig(CONFIG);
});

afterEach(() => rmSync(root, { recursive: true, force: true }));

/* Tests */

describe('eigenständiges Projekt', () => {
  it('ersetzt Dateien durch Vorlagen und löst deren Marker auf', () => {
    const main = run('main');
    expect(main.errors).toEqual([]);
    expect(main.read('tsconfig.json')).toBe('{ "strict": true }');
    expect(main.exists('tsconfig.base.json')).toBe(false);
    expect(main.exists('.swcrc')).toBe(false);
    expect(main.read('vitest.config.mts')).not.toContain('setup');
    expect(run('solution-24').read('vitest.config.mts')).toContain('setup');
  });

  it('übernimmt Werkzeuge mit der Version aus dem Hauptordner', () => {
    expect(JSON.parse(run('main').read('package.json'))).toEqual({
      name: 'travel-planner-next',
      scripts: { dev: 'next dev', typecheck: 'tsc --noEmit' },
      devDependencies: { postcss: '8', typescript: '6' },
      packageManager: 'pnpm@11.21.0',
    });
    expect(JSON.parse(run('final').read('package.json')).devDependencies).toEqual({ jsdom: '27', postcss: '8', typescript: '6' });
  });

  it('liefert Dateien ohne Marker erst ab ihrer Aufgabe und kürzt das Journal', () => {
    const journal = `${MIGRATIONS}/meta/_journal.json`;
    const main = run('main');
    expect([main.exists('docker-compose.yaml'), main.exists(journal)]).toEqual([false, false]);
    const seven = run('solution-7');
    expect(seven.exists('docker-compose.yaml')).toBe(true);
    expect(seven.exists(`${MIGRATIONS}/0001_trips.sql`)).toBe(false);
    expect(JSON.parse(seven.read(journal)).entries).toEqual([{ idx: 0, tag: '0000_init' }]);
    expect(run('final').read(journal)).toBe(JOURNAL);
  });

  it('lässt pnpm-workspace.yaml bei gemeinsamer Installation weg', () => {
    expect(run('main').exists('pnpm-workspace.yaml')).toBe(true);
    expect(run('solution-7', { sharedInstall: true }).exists('pnpm-workspace.yaml')).toBe(false);
  });

  it('meldet Einträge ohne Datei, unbekannte Pakete und falsche Aufgaben', () => {
    writeConfig({ remove: ['fehlt.json'], from: { 'nuxt/01': ['a'] }, devDependencies: { main: ['fehlt'] } });
    const { errors } = run('final');
    expect(errors).toHaveLength(3);
    for (const text of ['fehlt.json', 'nuxt/01', '„fehlt“']) expect(errors.join('\n')).toContain(text);
  });

  it('entfernt Blöcke nur für das Referenzprojekt', () => {
    write(`${appRoot}/a.ts`, 'const a = 1;\n/** @workshop-begin reference */\nconst nx = 1;\n/** @workshop-end */\n');
    const final = run('final');
    expect(final.errors).toEqual([]);
    expect(final.read('a.ts')).toBe('const a = 1;\n');
  });
});

describe('filterJournal', () => {
  it('liefert null ohne Migration', () => {
    expect(filterJournal(JOURNAL, new Set())).toBeNull();
  });
});
