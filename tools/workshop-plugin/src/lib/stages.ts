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

/** Trennt im Marker den Titel der Aufgabe vom Titel der Teilaufgabe. */
const TITLE_SEPARATOR = '\\';

/**
 * Zerlegt den Titel eines Markers in Aufgabe und Teilaufgabe.
 *
 * @remarks
 * `next/01.2 Grundstruktur erstellen\Seiten anlegen` → Aufgabe „Grundstruktur
 * erstellen“, Teilaufgabe „Seiten anlegen“. Ohne Trennzeichen gehört der Titel
 * zur angegebenen Nummer: bei `01` zur Aufgabe, bei `01.2` zur Teilaufgabe.
 */
export function splitTitle({ title, minor }: Pick<FoundExercise, 'minor' | 'title'>): { task: string; subtask: string } {
  const index = title.indexOf(TITLE_SEPARATOR);
  if (index >= 0) return { task: title.slice(0, index).trim(), subtask: title.slice(index + 1).trim() };
  return minor === null ? { task: title, subtask: '' } : { task: '', subtask: title };
}

/**
 * Meldet verschiedene Titel für dieselbe Nummer.
 *
 * @remarks
 * Der Titel der Aufgabe bestimmt den Branch-Namen; ein Tippfehler in einem
 * einzelnen Marker soll deshalb auffallen.
 */
export function findTitleConflicts(course: string, found: FoundExercise[]): string[] {
  const first = new Map<string, { title: string; place: string }>();
  const conflicts: string[] = [];
  for (const exercise of found) {
    if (exercise.course !== course) continue;
    const { task, subtask } = splitTitle(exercise);
    const place = `${exercise.file}:${exercise.line}`;
    const number = String(exercise.major).padStart(2, '0');
    const titles: [string, string][] = [[`${course}/${number}`, task]];
    if (exercise.minor !== null) titles.push([`${course}/${number}.${exercise.minor}`, subtask]);
    for (const [id, title] of titles) {
      if (!title) continue;
      const known = first.get(id);
      if (!known) first.set(id, { title, place });
      else if (known.title !== title) {
        conflicts.push(`${place}  ${id}: Titel „${title}“ weicht ab von „${known.title}“ (${known.place})`);
      }
    }
  }
  return conflicts;
}

/** Lösungsstände eines Kurses aus den gefundenen Aufgaben. */
export function stagesFor(course: string, found: FoundExercise[], withSubtasks = false): { stage: string; title: string }[] {
  const own = found.filter((exercise) => exercise.course === course);
  const stages = new Map<string, { stage: string; title: string }>();
  for (const exercise of own.sort((a, b) => a.major - b.major || (a.minor ?? 99) - (b.minor ?? 99))) {
    const key = `${exercise.major}`;
    const { task, subtask } = splitTitle(exercise);
    // Vorher: Titel des Markers ohne Teilnummer, sonst der ersten Teilaufgabe
    // if (!stages.has(key) || exercise.minor === null) stages.set(key, { stage: key, title: exercise.title });
    if (!stages.has(key)) stages.set(key, { stage: key, title: task || subtask });
    else if (task) stages.set(key, { stage: key, title: task });
    if (withSubtasks && exercise.minor !== null) {
      // Vorher: title: exercise.title
      stages.set(`${exercise.major}.${exercise.minor}`, { stage: `${exercise.major}.${exercise.minor}`, title: subtask || task });
    }
  }
  return [...stages.values()];
}
