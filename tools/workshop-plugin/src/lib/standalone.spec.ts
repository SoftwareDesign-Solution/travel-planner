/**
 * Tests für die gemeinsame Installation der exportierten Stände.
 */

/* Imports */
import { output } from '@nx/devkit';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import { runExport } from './export';
import { createWorkspaceYaml, useOwnBaseTsconfig } from './standalone';

/* Testdaten */

const APP = 'apps/travel-planner-next';

let root: string;

function write(file: string, content: string): void {
  mkdirSync(dirname(join(root, file)), { recursive: true });
  writeFileSync(join(root, file), content);
}

const read = (file: string) => readFileSync(join(root, 'out/next', file), 'utf8');
const runNext = () => runExport({ root, appRoot: APP }, { course: 'next', stage: 'main', out: 'out' });

/* Tests */

describe('createWorkspaceYaml', () => {
  it('ersetzt nur die Pakete, auch mit Windows-Zeilenenden', () => {
    expect(createWorkspaceYaml("packages:\r\n  - 'apps/*'\r\n  - 'tools/*'\r\nallowBuilds:\r\n  prisma: true\r\n")).toBe(
      'packages: []\nallowBuilds:\r\n  prisma: true\r\n',
    );
  });
});

describe('useOwnBaseTsconfig', () => {
  it('behält Kommentare und andere Pfade', () => {
    expect(useOwnBaseTsconfig('{ // Build\n "extends": "../../tsconfig.base.json", "x": "../../a" }')).toBe(
      '{ // Build\n "extends": "./tsconfig.base.json", "x": "../../a" }',
    );
  });
});

describe('Export mit gemeinsamer Installation', () => {
  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    vi.spyOn(output, 'note').mockImplementation(() => undefined);
    root = mkdtempSync(join(tmpdir(), 'workshop-standalone-'));
    execFileSync('git', ['init', '--quiet'], { cwd: root });
    write('pnpm-workspace.yaml', "packages:\n  - 'apps/*'\nallowBuilds:\n  prisma: true\n");
    write('tsconfig.base.json', '{ "compilerOptions": { "strict": true, "customConditions": ["@travel-planner/source"] } }');
    write(`${APP}/package.json`, '{ "name": "app", "scripts": { "dev": "next dev" }, "dependencies": { "next": "16" } }');
    write(`${APP}/tsconfig.json`, '{ "extends": "../../tsconfig.base.json" }');
  });

  afterEach(() => {
    vi.restoreAllMocks();
    rmSync(root, { recursive: true, force: true, maxRetries: 5 });
  });

  it('legt package.json und pnpm-workspace.yaml in den Kurs-Ordner', () => {
    expect(runNext()).toBe(true);
    expect(JSON.parse(read('package.json'))).toMatchObject({ name: 'workshop-next', dependencies: { next: '16' } });
    expect(JSON.parse(read('package.json'))).not.toHaveProperty('scripts');
    expect(read('pnpm-workspace.yaml')).toBe('packages: []\nallowBuilds:\n  prisma: true\n');
  });

  it('macht die tsconfig eines Stands unabhängig vom Monorepo', () => {
    runNext();
    expect(read('main/tsconfig.json')).toBe('{ "extends": "./tsconfig.base.json" }');
    expect(JSON.parse(read('main/tsconfig.base.json'))).toEqual({ compilerOptions: { strict: true } });
  });

  it('behält beim nächsten Export node_modules und .env, sonst nichts', () => {
    runNext();
    write('out/next/node_modules/next/package.json', '{}');
    write('out/next/main/.env', 'A=1');
    write('out/next/main/alt.ts', '');
    vi.mocked(output.note).mockClear();

    runNext();
    expect(existsSync(join(root, 'out/next/node_modules/next/package.json'))).toBe(true);
    expect(read('main/.env')).toBe('A=1');
    expect(existsSync(join(root, 'out/next/main/alt.ts'))).toBe(false);
    // Nichts geändert: kein erneuter Hinweis auf pnpm install
    expect(output.note).not.toHaveBeenCalled();

    write(`${APP}/package.json`, '{ "name": "app", "dependencies": { "next": "17" } }');
    runNext();
    expect(output.note).toHaveBeenCalledOnce();
  });
});
