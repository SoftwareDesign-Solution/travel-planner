/**
 * Stände und Aufgaben-Kennungen.
 */

/* Imports */
import type { ExerciseId, FoundExercise, Stage } from './types';

/* Konstanten */

const RE_EXERCISE_ID = /^([a-z-]+)\/(\d{2})(?:\.(\d))?$/;

/* Funktionen */

/** Zerlegt `react-basics/03.1` in Kurs und Nummer. */
export function parseExerciseId(id: string): ExerciseId | null {
  const match = RE_EXERCISE_ID.exec(id);
  if (!match) return null;
  return { course: match[1], major: Number(match[2]), minor: match[3] ? Number(match[3]) : null };
}

/** Stand aus `main`, `final`, `solution-3`, `solution-3.1`, `3` oder `3.1`. */
export function parseStage(stage: string): Stage {
  if (stage === 'main') return { major: 0, minor: 0, name: 'main' };
  if (stage === 'final') return { major: Infinity, minor: Infinity, name: 'final' };
  const match = /^(?:solution-)?(\d+)(?:[.-](\d))?$/.exec(stage);
  if (!match) throw new Error(`Unbekannter Stand „${stage}“ (main, final, solution-<N>, solution-<N>.<M>)`);
  return {
    major: Number(match[1]),
    minor: match[2] ? Number(match[2]) : Infinity,
    name: `solution-${match[1]}${match[2] ? `-${match[2]}` : ''}`,
  };
}

/**
 * Zeigt eine Aufgabe in diesem Stand die Lösung?
 *
 * @remarks
 * Fremde Kurse immer Lösung. Eigene: Nummer ≤ Stand; eine Aufgabe ohne
 * Teilnummer (`03`) gilt erst als gelöst, wenn alle Teilaufgaben gelöst sind.
 */
export function isSolved(exercise: ExerciseId, course: string, stage: Stage): boolean {
  if (exercise.course !== course) return true;
  if (exercise.major !== stage.major) return exercise.major < stage.major;
  return (exercise.minor ?? Infinity) <= stage.minor;
}

/** Titel als Teil eines Ordner- bzw. Branch-Namens (`Routing & Navigation` → `routing-navigation`). */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/** Lösungsstände eines Kurses aus den gefundenen Aufgaben. */
export function stagesFor(course: string, found: FoundExercise[], withSubtasks = false): { stage: string; title: string }[] {
  const own = found.filter((exercise) => exercise.course === course);
  const stages = new Map<string, { stage: string; title: string }>();
  for (const exercise of own.sort((a, b) => a.major - b.major || (a.minor ?? 99) - (b.minor ?? 99))) {
    const key = `${exercise.major}`;
    if (!stages.has(key) || exercise.minor === null) stages.set(key, { stage: key, title: exercise.title });
    if (withSubtasks && exercise.minor !== null) {
      stages.set(`${exercise.major}.${exercise.minor}`, { stage: `${exercise.major}.${exercise.minor}`, title: exercise.title });
    }
  }
  return [...stages.values()];
}
