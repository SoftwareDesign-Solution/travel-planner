/**
 * Tests für die Liste der Aufgaben.
 */

/* Imports */
import { stripVTControlCharacters } from 'node:util';

import type { FoundExercise } from './types';

import { formatExercises } from './export';

/* Testdaten */

function found(minor: number | null, title: string): FoundExercise {
  return { course: 'next', major: 1, minor, id: minor ? `next/01.${minor}` : 'next/01', title, file: 'page.tsx', line: 3 };
}

/* Tests */

describe('formatExercises', () => {
  const lines = formatExercises([
    found(2, 'Grundstruktur\\Seiten anlegen'),
    found(1, 'Layout'),
    found(null, 'Grundstruktur'),
  ]).map((line) => stripVTControlCharacters(line));

  it('trennt Aufgabe und Teilaufgabe in Spalten und sortiert nach Nummer', () => {
    expect(lines).toEqual([
      'Nummer     Aufgabe        Teilaufgabe     Datei',
      'next/01    Grundstruktur  –               page.tsx:3',
      'next/01.1  fehlt          Layout          page.tsx:3',
      'next/01.2  Grundstruktur  Seiten anlegen  page.tsx:3',
    ]);
  });
});
