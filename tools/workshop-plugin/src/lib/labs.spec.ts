/**
 * Tests für die mitgelieferten Dateien der Lab-Ordner.
 */

/* Imports */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import { exportStage } from './export';
import { parseStage } from './stages';

/* Testdaten */

const appRoot = 'apps/travel-planner-next';
const LAB = 'labs/exercise-3-detailseiten';

let root: string;

function write(file: string, text: string): void {
  const path = join(root, file);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, text);
}

function run(stage: string) {
  const outDir = join(root, 'dist', stage);
  const { errors } = exportStage({ root, appRoot }, 'next', parseStage(stage), { outDir, write: true });
  return { errors, outDir };
}

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'workshop-labs-'));
  execFileSync('git', ['init', '--quiet'], { cwd: root });
  write(`${appRoot}/${LAB}/aufgabe.md`, '# Aufgabe 3\n');
  write(
    `${appRoot}/src/Chart.tsx`,
    [
      '/**', ' * Diagramm', ' *', ' * @exercise next/03.1 Detailseiten\\Diagramm', ' */', 'const a = 1;',
      '/** @exercise-begin next/05 Bilder */', '/** @solution-start */', 'const b = 2;', '/** @solution-end */',
      '/** @exercise-end */', '',
    ].join('\n'),
  );
});

afterEach(() => rmSync(root, { recursive: true, force: true }));

/* Tests */

describe('labs in tools/workshops/next.json', () => {
  it('legt die Datei in jedem Stand im Lösungsstand ihrer Aufgabe ab', () => {
    write('tools/workshops/next.json', JSON.stringify({ labs: { 'next/03': ['src/*.tsx'] } }));
    for (const stage of ['main', 'solution-3', 'final']) {
      const { errors, outDir } = run(stage);
      expect(errors).toEqual([]);
      expect(readFileSync(join(outDir, LAB, 'files/src/Chart.tsx'), 'utf8')).toBe('/**\n * Diagramm\n */\nconst a = 1;\n');
    }
    expect(existsSync(join(root, 'dist/main/src/Chart.tsx'))).toBe(false);
  });

  it('überspringt Aufgaben ohne Lab-Ordner', () => {
    write('tools/workshops/next.json', JSON.stringify({ labs: { 'next/05': ['src/Chart.tsx'] } }));
    expect(run('main').errors).toEqual([]);
  });

  it('meldet fehlende, zu frühe und doppelte Dateien', () => {
    write('tools/workshops/next.json', JSON.stringify({ labs: { 'next/02': ['src/Chart.tsx'], 'next/03': ['src/Chart.tsx', 'src/fehlt.ts'] } }));
    write(`${appRoot}/labs/exercise-2-karten/aufgabe.md`, '# Aufgabe 2\n');
    write(`${appRoot}/${LAB}/files/src/Chart.tsx`, 'const a = 0;\n');
    expect(run('main').errors).toEqual([
      'tools/workshops/next.json: next/02: src/Chart.tsx gibt es in Aufgabe 2 noch nicht',
      'tools/workshops/next.json: next/03: keine Datei für „src/fehlt.ts“',
      `tools/workshops/next.json: next/03: ${LAB}/files/src/Chart.tsx liegt schon von Hand im Lab-Ordner`,
    ]);
  });

  it('meldet unbekannte Kurse und Abschnitte', () => {
    write('tools/workshops/nxt.json', '{}');
    write('tools/workshops/next.json', JSON.stringify({ lab: {} }));
    expect(run('main').errors).toEqual([
      'tools/workshops/next.json: unbekannter Abschnitt „lab“',
      'tools/workshops/nxt.json: unbekannter Kurs „nxt“',
    ]);
  });
});
