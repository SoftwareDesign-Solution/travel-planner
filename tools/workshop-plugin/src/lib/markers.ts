/**
 * Workshop- und Aufgaben-Marker auflösen.
 *
 * @remarks
 * Reihenfolge je Datei: Datei-Header (`@workshop`, `@exercise`, `@chapter`),
 * Kurs-Blöcke (`@workshop-begin`/`@workshop-end`), Aufgaben
 * (`@exercise-begin` … `@exercise-end`). Übertragen aus
 * `tools/export-workshop.mjs`, Verhalten unverändert.
 */

/* Imports */
import type { ExerciseId, FoundExercise, Line, Report, Stage } from './types';

import { checkCourse, includedCourses } from './courses';
import { isSolved, parseExerciseId } from './stages';

/* Konstanten */

/** Kommentaranfang und -ende, in denen Marker stehen dürfen. */
const OPEN = String.raw`(?:\/\*\*|\/\*|\{\/\*|<!--)`;
const CLOSE = String.raw`(?:\*\/\}?|-->)`;

const RE_BLOCK = new RegExp(
  String.raw`^\s*${OPEN}\s*@(workshop-begin|workshop-end|exercise-begin|exercise-end|solution-start|solution-end)\b(.*?)\s*${CLOSE}\s*$`,
);
const RE_STARTER = new RegExp(String.raw`^(\s*)${OPEN}\s*@exercise-starter\b(.*)$`);
const RE_STARTER_CLOSE = new RegExp(String.raw`${CLOSE}\s*$`);
const RE_HEADER = new RegExp(
  String.raw`^\s*(?:\*|${OPEN})?\s*@(workshop|exercise|chapter)\s+(\S+)(.*?)\s*(?:${CLOSE})?\s*$`,
);
const RE_OPENS = new RegExp(String.raw`^\s*${OPEN}`);

/* Fehler */

/** Fehler an einer Stelle im Code (`datei:zeile  meldung`). */
export class MarkerError extends Error {
  constructor(file: string, line: number, message: string) {
    super(`${file}:${line}  ${message}`);
  }
}

/* Schreibweise */

/** Marker mit eigener Kommentarzeile. */
const BLOCK_KEYWORDS = new Set([
  'workshop-begin', 'workshop-end', 'exercise-begin', 'exercise-end', 'exercise-starter', 'solution-start', 'solution-end',
]);

/** Marker am Zeilenanfang (auch mit kaputtem Kommentaranfang) oder direkt nach einem Kommentaranfang. */
const RE_CANDIDATE = /(?:^[\s/{<!*-]*|\/\*+\s*|<!--\s*)@((?:workshop|exercise|solution)[\w-]*)/;

/** Zusammengehörige Kommentarzeichen. */
const COMMENT_PAIRS: [open: RegExp, close: RegExp, text: string][] = [
  [/^\{\/\*/, /\*\/\}$/, '*/}'],
  [/^<!--/, /-->$/, '-->'],
  [/^\/\*/, /\*\/$/, '*/'],
];

/**
 * Prüft, ob ein Marker richtig geschrieben ist.
 *
 * @remarks
 * Ein Tippfehler wie `/** @solution-start *` macht den Marker für den Export
 * unsichtbar: Er bliebe als Text im Workshop-Projekt stehen.
 *
 * @returns Meldung oder `null`, wenn die Zeile stimmt oder keinen Marker enthält
 */
export function checkMarkerSyntax(text: string): string | null {
  const keyword = RE_CANDIDATE.exec(text)?.[1];
  if (!keyword) return null;
  const line = text.trim();

  // `@workshop <kurs>` und `@exercise <kurs>/<nr>` stehen im Datei-Header
  if (keyword === 'workshop' || keyword === 'exercise') {
    if (RE_HEADER.test(text)) return null;
    return new RegExp(`@${keyword}\\s*(?:\\*/|$)`).test(line)
      ? `@${keyword}: Angabe fehlt (${keyword === 'workshop' ? '<kurs>' : '<kurs>/<nr> <titel>'})`
      : `@${keyword}: gehört in den Datei-Header (Zeile mit „ * “)`;
  }
  if (!BLOCK_KEYWORDS.has(keyword)) return `unbekannter Marker „@${keyword}“`;

  const pair = COMMENT_PAIRS.find(([open]) => open.test(line));
  if (!pair) return `@${keyword}: Kommentar nicht richtig geöffnet oder Marker nicht allein in der Zeile`;
  if (!new RegExp(`^(?:\\{?/\\*+|<!--)\\s*@${keyword}`).test(line)) return `@${keyword}: muss allein in einer Zeile stehen`;

  const [, close, closeText] = pair;
  if (close.test(line)) return null;
  // Der Starter darf über mehrere Zeilen gehen; ein Stern am Ende ist aber ein halbes Kommentarende
  if (keyword === 'exercise-starter' && !/(?:\*\/?|--)$/.test(line.replace(/^\{?\/\*+/, ''))) return null;
  return line.includes('*/') || line.includes('-->')
    ? `@${keyword}: Zeile muss mit „${closeText}“ enden`
    : `@${keyword}: Kommentar nicht geschlossen, „${closeText}“ fehlt am Zeilenende`;
}

/* Kurs-Blöcke */

/**
 * Schritt 1: Kurs-Blöcke (`@workshop-begin`/`@workshop-end`).
 *
 * @remarks
 * Eigene Kurse bleiben; ist der Inhalt auskommentiert (jede Zeile mit `//`,
 * oder als Ganzes in `{/* … *\/}` bzw. `<!-- … -->` auf eigenen Zeilen), wird er
 * einkommentiert. Fremde Blöcke werden gelöscht, Marker immer entfernt.
 */
export function resolveWorkshopBlocks(lines: Line[], file: string, courses: Set<string>, report: Report): Line[] {
  const out: Line[] = [];
  let block: { line: number; courses: string[]; body: Line[] } | null = null;

  for (const line of lines) {
    const match = RE_BLOCK.exec(line.t);
    const kind = match?.[1];

    if (kind === 'workshop-begin') {
      if (block) report(new MarkerError(file, line.n, `@workshop-begin in offenem Block (Zeile ${block.line}) – Kurs-Blöcke nicht verschachteln`));
      const ids = match?.[2].trim().split(/\s+/)[0]?.split(',') ?? [];
      for (const id of ids) {
        // Vorher: if (!KNOWN_COURSES.has(id)) report(new MarkerError(file, line.n, `unbekannter Kurs „${id}“`));
        const problem = checkCourse(file, id);
        if (problem) report(new MarkerError(file, line.n, problem));
      }
      block = { line: line.n, courses: ids, body: [] };
      continue;
    }
    if (kind === 'workshop-end') {
      if (!block) {
        report(new MarkerError(file, line.n, '@workshop-end ohne @workshop-begin'));
        continue;
      }
      if (block.courses.some((id) => courses.has(id))) out.push(...uncomment(block.body));
      block = null;
      continue;
    }
    if (block) block.body.push(line);
    else out.push(line);
  }

  if (block) {
    report(new MarkerError(file, block.line, '@workshop-begin ohne @workshop-end'));
    // Rest trotzdem weiter prüfen
    out.push(...block.body);
  }
  return out;
}

/** Index der letzten nicht leeren Zeile; -1, wenn es keine gibt. */
function lastFilledIndex(body: Line[]): number {
  for (let index = body.length - 1; index >= 0; index--) {
    if (body[index].t.trim() !== '') return index;
  }
  return -1;
}

/** Hebt die Auskommentierung eines inaktiven Kurs-Blocks auf. */
export function uncomment(body: Line[]): Line[] {
  const filled = body.filter((line) => line.t.trim() !== '');
  if (filled.length === 0) return body;

  if (filled.every((line) => /^\s*\/\//.test(line.t))) {
    return body.map((line) => ({ ...line, t: line.t.replace(/^(\s*)\/\/ ?/, '$1') }));
  }
  const first = body.findIndex((line) => line.t.trim() !== '');
  const last = lastFilledIndex(body);
  const wrappers = [
    ['{/*', '*/}'],
    ['<!--', '-->'],
  ];
  for (const [open, close] of wrappers) {
    if (body[first].t.trim() === open && body[last].t.trim() === close) {
      return body.filter((_, index) => index !== first && index !== last);
    }
  }
  return body;
}

/* Aufgaben */

/**
 * Schritt 2: Aufgaben (`@exercise-begin` … `@exercise-end`), verschachtelt.
 *
 * @returns Zeilen des Stands; gefundene Aufgaben landen in `found`
 */
export function resolveExercises(
  lines: Line[],
  file: string,
  course: string,
  stage: Stage,
  report: Report,
  found: FoundExercise[],
): Line[] {
  let index = 0;

  /** Liest Zeilen bis zu einem Ende-Marker; Aufgaben darin rekursiv. */
  function parseUntil(endKinds: string[]): { out: Line[]; end: string | null } {
    const out: Line[] = [];
    while (index < lines.length) {
      const line = lines[index];
      const match = RE_BLOCK.exec(line.t);
      const kind = match?.[1];

      if (kind && endKinds.includes(kind)) return { out, end: kind };
      if (kind === 'exercise-begin') {
        out.push(...parseExercise(match?.[2].trim() ?? ''));
        continue;
      }
      if (kind === 'workshop-begin' || kind === 'workshop-end') {
        report(new MarkerError(file, line.n, `@${kind} innerhalb einer Aufgabe – Kurs-Blöcke gehören außen herum`));
      } else if (kind) {
        report(new MarkerError(file, line.n, `@${kind} an unerwarteter Stelle`));
      } else if (RE_STARTER.test(line.t)) {
        report(new MarkerError(file, line.n, '@exercise-starter außerhalb einer Aufgabe'));
      }
      out.push(line);
      index++;
    }
    return { out, end: null };
  }

  function parseExercise(rest: string): Line[] {
    const beginLine = lines[index].n;
    const [id = '', ...titleWords] = rest.split(/\s+/);
    const exercise = parseExerciseId(id);
    if (!exercise) report(new MarkerError(file, beginLine, `ungültige Aufgabe „${id}“ (Format <kurs>/<nr>, z. B. react-basics/03 oder react-basics/03.1)`));
    // Vorher: else if (!KNOWN_COURSES.has(exercise.course)) report(new MarkerError(file, beginLine, `unbekannter Kurs „${exercise.course}“`));
    const courseProblem = exercise && checkCourse(file, exercise.course);
    if (courseProblem) report(new MarkerError(file, beginLine, courseProblem));
    if (exercise) found.push({ ...exercise, id, title: titleWords.join(' '), file, line: beginLine });
    index++;

    // @solution-start (Leerzeilen davor erlaubt)
    while (index < lines.length && lines[index].t.trim() === '') index++;
    if (RE_BLOCK.exec(lines[index]?.t ?? '')?.[1] !== 'solution-start') {
      report(new MarkerError(file, beginLine, `Aufgabe ${id}: @solution-start fehlt direkt nach @exercise-begin`));
    } else index++;

    const solution = parseUntil(['solution-end', 'exercise-end']);
    if (solution.end !== 'solution-end') {
      report(new MarkerError(file, beginLine, `Aufgabe ${id}: @solution-end fehlt`));
    } else index++;

    // optionaler Starter
    let starter: Line[] = [];
    while (index < lines.length && lines[index].t.trim() === '') index++;
    const starterMatch = RE_STARTER.exec(lines[index]?.t ?? '');
    if (starterMatch) {
      const starterLine = lines[index].n;
      const first = starterMatch[2];
      if (RE_STARTER_CLOSE.test(first)) {
        // einzeilig: /** @exercise-starter return null */
        starter = [{ t: starterMatch[1] + first.replace(RE_STARTER_CLOSE, '').trim(), n: starterLine }];
        index++;
      } else {
        if (first.trim()) starter.push({ t: starterMatch[1] + first.trim(), n: starterLine });
        index++;
        let closed = false;
        while (index < lines.length) {
          const line = lines[index];
          index++;
          if (/^\s*(?:\*\/\}?|-->)\s*$/.test(line.t)) {
            closed = true;
            break;
          }
          // Vorher: if (RE_BLOCK.test(line.t)) – ein doppeltes @exercise-starter fiel nicht auf
          if (RE_BLOCK.test(line.t) || RE_STARTER.test(line.t)) report(new MarkerError(file, line.n, `Aufgabe ${id}: Marker im Starter`));
          starter.push(line);
        }
        if (!closed) report(new MarkerError(file, starterLine, `Aufgabe ${id}: Starter nicht geschlossen (eigene Zeile mit */, */} bzw. -->)`));
      }
    }

    while (index < lines.length && lines[index].t.trim() === '') index++;
    if (RE_BLOCK.exec(lines[index]?.t ?? '')?.[1] !== 'exercise-end') {
      report(new MarkerError(file, beginLine, `Aufgabe ${id}: @exercise-end fehlt`));
    } else index++;

    if (!exercise) return solution.out;
    return isSolved(exercise, course, stage) ? solution.out : starter;
  }

  return parseUntil([]).out;
}

/* Datei-Header */

/**
 * Datei-Header: `@workshop`, `@exercise` und `@chapter`.
 *
 * @returns `null`, wenn die Datei in diesem Export fehlt; sonst die Zeilen ohne Marker
 */
export function resolveHeader(
  lines: Line[],
  file: string,
  course: string,
  courses: Set<string>,
  stage: Stage,
  report: Report,
  found: FoundExercise[],
): Line[] | null {
  const workshops: string[] = [];
  let fileExercise: ExerciseId | null = null;
  const out: Line[] = [];

  for (const line of lines) {
    const match = RE_HEADER.exec(line.t);
    if (!match) {
      out.push(line);
      continue;
    }
    const [, tag, value, rest] = match;
    // Endet der Kommentar in derselben Zeile (` * @workshop x *\/`), bleibt das Kommentarende stehen
    const closer = /(\*\/\}?|-->)\s*$/.exec(line.t);
    if (closer && !RE_OPENS.test(line.t)) out.push({ ...line, t: `${/^\s*/.exec(line.t)?.[0] ?? ''}${closer[1]}` });
    if (tag === 'workshop') {
      // Vorher: if (!KNOWN_COURSES.has(value)) report(new MarkerError(file, line.n, `unbekannter Kurs „${value}“`));
      const problem = checkCourse(file, value);
      if (problem) report(new MarkerError(file, line.n, problem));
      workshops.push(value);
      continue;
    }
    if (tag === 'exercise') {
      const exercise = parseExerciseId(value);
      if (!exercise) {
        report(new MarkerError(file, line.n, `ungültige Aufgabe „${value}“`));
        continue;
      }
      const problem = checkCourse(file, exercise.course);
      if (problem) report(new MarkerError(file, line.n, problem));
      fileExercise = exercise;
      found.push({ ...exercise, id: value, title: rest.trim(), file, line: line.n, wholeFile: true });
      continue;
    }
    // @chapter: nur für enthaltene Kurse behalten
    if (courses.has(value)) out.push(line);
  }

  if (workshops.length > 0 && !workshops.some((id) => courses.has(id))) return null;
  if (fileExercise && !isSolved(fileExercise, course, stage)) return null;
  return tidyComments(out);
}

/** Entfernt Leerzeilen ` *` direkt vor dem Kommentarende, die nach dem Entfernen von Tags übrig bleiben. */
export function tidyComments(lines: Line[]): Line[] {
  return lines.filter((line, index) => !(/^\s*\*\s*$/.test(line.t) && /^\s*\*\/\s*$/.test(lines[index + 1]?.t ?? '')));
}

/* Datei */

/**
 * Löst alle Marker einer Datei auf.
 *
 * @returns Inhalt des Stands oder `null`, wenn die Datei in diesem Stand fehlt
 */
export function resolveFile(
  text: string,
  file: string,
  course: string,
  stage: Stage,
  report: Report,
  found: FoundExercise[],
): string | null {
  const courses = includedCourses(course);
  const newline = text.includes('\r\n') ? '\r\n' : '\n';
  const source: Line[] = text.split(/\r?\n/).map((t, index) => ({ t, n: index + 1 }));

  const syntaxErrors = source.flatMap(({ t, n }) => {
    const problem = checkMarkerSyntax(t);
    return problem ? [new MarkerError(file, n, problem)] : [];
  });
  syntaxErrors.forEach(report);
  // Ein falsch geschriebener Marker zieht Folgefehler nach sich („@solution-start fehlt“); erst ihn beheben
  const reportStructure: Report = syntaxErrors.length > 0 ? () => undefined : report;

  const header = resolveHeader(source, file, course, courses, stage, report, found);
  if (header === null) return null;
  // Vorher: resolveWorkshopBlocks(…, report) und resolveExercises(…, report, found)
  const blocks = resolveWorkshopBlocks(header, file, courses, reportStructure);
  const lines = resolveExercises(blocks, file, course, stage, reportStructure, found);
  // Entfernte Blöcke hinterlassen doppelte Leerzeilen: auf eine kürzen
  return lines
    .filter((line, index) => !(line.t.trim() === '' && lines[index - 1]?.t.trim() === ''))
    .map((line) => line.t)
    .join(newline);
}
