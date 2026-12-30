/**
 * Tests für Titel und Stände der Aufgaben.
 */

/* Imports */
import type { FoundExercise } from './types';

import { findTitleConflicts, parseExerciseId, slugify, stagesFor } from './stages';

/* Testdaten */

const TASK = 'Grundstruktur des Travel Planners erstellen';

function found(id: string, title: string, line = 1): FoundExercise {
  const exercise = parseExerciseId(id);
  if (!exercise) throw new Error(id);
  return { ...exercise, id, title, file: 'page.tsx', line };
}

/* Tests */

describe('stagesFor', () => {
  it('benennt den Stand nach der Aufgabe, nicht nach der Teilaufgabe', () => {
    const stages = stagesFor('next', [
      found('next/01.2', `${TASK}\\Startseite und Katalogseite anlegen`),
      found('next/01.1', `${TASK}\\Layout der Route Group anlegen`),
    ]);
    expect(stages).toEqual([{ stage: '1', title: TASK }]);
    expect(slugify(stages[0].title)).toBe('grundstruktur-des-travel-planners-erstellen');
  });

  it('benennt Teilstände nach der Teilaufgabe', () => {
    expect(stagesFor('next', [found('next/01.2', `${TASK}\\Seiten anlegen`)], true)).toEqual([
      { stage: '1', title: TASK },
      { stage: '1.2', title: 'Seiten anlegen' },
    ]);
  });

  it('versteht weiterhin Titel ohne Trennzeichen', () => {
    expect(stagesFor('next', [found('next/01.1', 'Layout'), found('next/01', TASK)])).toEqual([{ stage: '1', title: TASK }]);
    expect(stagesFor('next', [found('next/01.1', 'Layout')])).toEqual([{ stage: '1', title: 'Layout' }]);
  });
});

describe('findTitleConflicts', () => {
  it('meldet abweichende Titel von Aufgabe und Teilaufgabe', () => {
    const conflicts = findTitleConflicts('next', [
      found('next/01.1', `${TASK}\\Layout`),
      found('next/01.2', 'Grundstruktur erstelen\\Seiten', 2),
      found('next/01.2', `${TASK}\\Seite`, 3),
    ]);
    expect(conflicts).toHaveLength(2);
    expect(conflicts[0]).toContain('page.tsx:2  next/01: Titel „Grundstruktur erstelen“');
    expect(conflicts[1]).toContain('page.tsx:3  next/01.2: Titel „Seite“');
  });

  it('akzeptiert gleiche Titel und fremde Kurse', () => {
    expect(findTitleConflicts('next', [
      found('next/01.1', `${TASK}\\Layout`),
      found('next/01', TASK),
      found('nuxt/01', 'Anderer Titel'),
    ])).toEqual([]);
  });
});
