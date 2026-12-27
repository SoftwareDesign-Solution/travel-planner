#!/usr/bin/env node
/**
 * Export-Skript für Workshop-Projekte – löst Workshop- und Aufgaben-Marker auf.
 *
 * @remarks
 * Erster Stand für das Testen der Marker (siehe ROADMAP „Workshop-Marker“,
 * „Aufgaben-Marker“, „Kombination“ und Phase 15). Kopiert die App eines Kurses
 * aus dem aktuellen Arbeitsstand, löst die Marker für einen Stand auf und
 * schreibt das Ergebnis nach `dist/workshops/<kurs>/<stand>/`.
 *
 * Noch nicht enthalten (eigene ROADMAP-Punkte in Phase 15): ungenutzte Imports
 * entfernen, Nx-Bezüge lösen, flache Struktur für Basics, Build-Prüfung,
 * Bereitstellen im Workshop-Repo.
 *
 * Aufruf (im Workspace-Root):
 *
 * ```bash
 * node tools/export-workshop.mjs --check                         # alle Marker prüfen
 * node tools/export-workshop.mjs --course vue-basics --check     # nur einen Kurs prüfen
 * node tools/export-workshop.mjs --course react-basics            # Endstand (alle Lösungen)
 * node tools/export-workshop.mjs --course storybook-react --stage main
 * node tools/export-workshop.mjs --course storybook-react --stage solution-6
 * node tools/export-workshop.mjs --course storybook-react --stages all
 * node tools/export-workshop.mjs --course storybook-react --list   # Aufgaben auflisten
 * ```
 *
 * Dateien, die im Workshop erst später an ihren Platz umziehen (z. B. in einen
 * Nuxt-Layer), stehen in `tools/workshop-paths.json`.
 *
 * Optionen: `--out <ordner>` (Standard `dist/workshops`), `--subtasks` (bei
 * `--stages all` auch Stände je Teilaufgabe).
 *
 * Kurzform über die Root-`package.json`, weitere Optionen werden angehängt:
 * `pnpm react:export:storybook-react --stage main`, `pnpm react:export:react-basics --check`,
 * `pnpm export:check` (alle Kurse).
 *
 * Nur Node, keine zusätzlichen Pakete.
 */

/* Imports */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

/* Konstanten */

const ROOT = process.cwd();

/** Kurse und ihre App. */
const COURSES = {
  'react-basics': 'travel-planner-react',
  'react-advanced': 'travel-planner-react',
  'storybook-react': 'travel-planner-react',
  'vue-basics': 'travel-planner-vue',
  'vue-advanced': 'travel-planner-vue',
  next: 'travel-planner-next',
  nuxt: 'travel-planner-nuxt',
};

/** Kurse, deren Blöcke und Dateien ein Export zusätzlich enthält. */
const INCLUDES = {
  'storybook-react': ['react-advanced'],
};

/** Dateien, in denen Marker aufgelöst werden. */
const TEXT_EXTENSIONS = new Set([
  '.ts', '.tsx', '.mts', '.cts', '.js', '.jsx', '.mjs', '.cjs', '.vue', '.mdx', '.html',
]);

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
const RE_EXERCISE_ID = /^([a-z-]+)\/(\d{2})(?:\.(\d))?$/;

/* Hilfsfunktionen */

class MarkerError extends Error {
  constructor(file, line, message) {
    super(`${file}:${line}  ${message}`);
  }
}

/** Kurse, die ein Export enthält (z. B. storybook-react → auch react-advanced). */
function includedCourses(course) {
  return new Set([course, ...(INCLUDES[course] ?? [])]);
}

/** Zerlegt `react-basics/03.1` in Kurs und Nummer. */
function parseExerciseId(id) {
  const match = RE_EXERCISE_ID.exec(id);
  if (!match) return null;
  return { course: match[1], major: Number(match[2]), minor: match[3] ? Number(match[3]) : null };
}

/** Stand aus `main`, `final`, `solution-3`, `solution-3.1`, `3` oder `3.1`. */
function parseStage(stage) {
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
function isSolved(exercise, course, stage) {
  if (exercise.course !== course) return true;
  if (exercise.major !== stage.major) return exercise.major < stage.major;
  return (exercise.minor ?? Infinity) <= stage.minor;
}

/** Glob mit `*` und `**` als regulärer Ausdruck (Pfade mit `/`). */
function globToRegExp(glob) {
  let re = '';
  for (let i = 0; i < glob.length; i++) {
    const c = glob[i];
    if (c === '*' && glob[i + 1] === '*') {
      re += glob[i + 2] === '/' ? '(?:.*/)?' : '.*';
      i += glob[i + 2] === '/' ? 2 : 1;
    } else if (c === '*') re += '[^/]*';
    else re += c.replace(/[.+?^${}()|[\]\\]/g, '\\$&');
  }
  return new RegExp(`^${re}$`);
}

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function git(args) {
  return execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
}

/**
 * Dateien der App aus Git (berücksichtigt `.gitignore`).
 *
 * @remarks
 * Inhalt aus dem Arbeitsstand, damit nicht committete Marker sofort testbar
 * sind. Ausnahme: Dateien mit `skip-worktree` (z. B. `mock-api/data.json` mit
 * dem eigenen Testkonto) kommen aus dem letzten Commit.
 */
function listAppFiles(app) {
  const output = git(['ls-files', '-v', '-z', '--cached', '--others', '--exclude-standard', `apps/${app}`]);
  return output
    .split('\0')
    .filter(Boolean)
    .map((entry) => {
      // `git ls-files -v`: Kennbuchstabe, Leerzeichen, Pfad (unversionierte Dateien: „?“)
      const flag = entry[0];
      const file = entry.slice(2);
      return { file, skipWorktree: flag === 'S' };
    })
    .filter(({ file }) => fs.existsSync(path.join(ROOT, file)));
}

function readFile({ file, skipWorktree }) {
  if (skipWorktree) return execFileSync('git', ['show', `HEAD:${file}`], { cwd: ROOT, maxBuffer: 64 * 1024 * 1024 });
  return fs.readFileSync(path.join(ROOT, file));
}

/* Marker auflösen */

/**
 * Schritt 1: Kurs-Blöcke (`@workshop-begin`/`@workshop-end`).
 *
 * @remarks
 * Eigene Kurse bleiben; ist der Inhalt auskommentiert (jede Zeile mit `//`,
 * oder als Ganzes in `{/* … *\/}` bzw. `<!-- … -->` auf eigenen Zeilen), wird er
 * einkommentiert. Fremde Blöcke werden gelöscht, Marker immer entfernt.
 */
function resolveWorkshopBlocks(lines, file, courses, report) {
  const out = [];
  let block = null;

  lines.forEach((line) => {
    const match = RE_BLOCK.exec(line.t);
    const kind = match?.[1];

    if (kind === 'workshop-begin') {
      if (block) report(new MarkerError(file, line.n, `@workshop-begin in offenem Block (Zeile ${block.line}) – Kurs-Blöcke nicht verschachteln`));
      const ids = match[2].trim().split(/\s+/)[0]?.split(',') ?? [];
      for (const id of ids) {
        if (!COURSES[id]) report(new MarkerError(file, line.n, `unbekannter Kurs „${id}“`));
      }
      block = { line: line.n, courses: ids, body: [] };
      return;
    }
    if (kind === 'workshop-end') {
      if (!block) {
        report(new MarkerError(file, line.n, '@workshop-end ohne @workshop-begin'));
        return;
      }
      if (block.courses.some((id) => courses.has(id))) out.push(...uncomment(block.body));
      block = null;
      return;
    }
    if (block) block.body.push(line);
    else out.push(line);
  });

  if (block) {
    report(new MarkerError(file, block.line, '@workshop-begin ohne @workshop-end'));
    // Rest trotzdem weiter prüfen
    out.push(...block.body);
  }
  return out;
}

/** Hebt die Auskommentierung eines inaktiven Kurs-Blocks auf. */
function uncomment(body) {
  const filled = body.filter((line) => line.t.trim() !== '');
  if (filled.length === 0) return body;

  if (filled.every((line) => /^\s*\/\//.test(line.t))) {
    return body.map((line) => ({ ...line, t: line.t.replace(/^(\s*)\/\/ ?/, '$1') }));
  }
  const first = body.findIndex((line) => line.t.trim() !== '');
  const last = body.findLastIndex((line) => line.t.trim() !== '');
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

/**
 * Schritt 2: Aufgaben (`@exercise-begin` … `@exercise-end`), verschachtelt.
 *
 * @returns Zeilen des Stands und die gefundenen Aufgaben
 */
function resolveExercises(lines, file, course, stage, report, found) {
  let index = 0;

  /** Liest Zeilen bis zu einem Ende-Marker; Aufgaben darin rekursiv. */
  function parseUntil(endKinds) {
    const out = [];
    while (index < lines.length) {
      const line = lines[index];
      const match = RE_BLOCK.exec(line.t);
      const kind = match?.[1];

      if (kind && endKinds.includes(kind)) return { out, end: kind };
      if (kind === 'exercise-begin') {
        out.push(...parseExercise(match[2].trim()));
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

  function parseExercise(rest) {
    const beginLine = lines[index].n;
    const [id, ...titleWords] = rest.split(/\s+/);
    const exercise = parseExerciseId(id ?? '');
    if (!exercise) report(new MarkerError(file, beginLine, `ungültige Aufgabe „${id}“ (Format <kurs>/<nr>, z. B. react-basics/03 oder react-basics/03.1)`));
    else if (!COURSES[exercise.course]) report(new MarkerError(file, beginLine, `unbekannter Kurs „${exercise.course}“`));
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
    let starter = [];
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
          if (RE_BLOCK.test(line.t)) report(new MarkerError(file, line.n, `Aufgabe ${id}: Marker im Starter`));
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

  const { out } = parseUntil([]);
  return out;
}

/**
 * Datei-Header: `@workshop`, `@exercise` und `@chapter`.
 *
 * @returns `null`, wenn die Datei in diesem Export fehlt; sonst die Zeilen ohne Marker
 */
function resolveHeader(lines, file, course, courses, stage, report, found) {
  const workshops = [];
  let fileExercise = null;
  const out = [];

  lines.forEach((line) => {
    const match = RE_HEADER.exec(line.t);
    if (!match) {
      out.push(line);
      return;
    }
    const [, tag, value, rest] = match;
    // Endet der Kommentar in derselben Zeile (` * @workshop x *\/`), bleibt das Kommentarende stehen
    const closer = /(\*\/\}?|-->)\s*$/.exec(line.t);
    const opensHere = new RegExp(String.raw`^\s*${OPEN}`).test(line.t);
    if (closer && !opensHere) out.push({ ...line, t: `${line.t.match(/^\s*/)[0]}${closer[1]}` });
    if (tag === 'workshop') {
      if (!COURSES[value]) report(new MarkerError(file, line.n, `unbekannter Kurs „${value}“`));
      workshops.push(value);
      return;
    }
    if (tag === 'exercise') {
      const exercise = parseExerciseId(value);
      if (!exercise) {
        report(new MarkerError(file, line.n, `ungültige Aufgabe „${value}“`));
        return;
      }
      fileExercise = exercise;
      found.push({ ...exercise, id: value, title: rest.trim(), file, line: line.n, wholeFile: true });
      return;
    }
    // @chapter: nur für enthaltene Kurse behalten
    if (courses.has(value)) out.push(line);
  });

  if (workshops.length > 0 && !workshops.some((id) => courses.has(id))) return null;
  if (fileExercise && !isSolved(fileExercise, course, stage)) return null;
  return tidyComments(out);
}

/** Entfernt Leerzeilen ` *` direkt vor dem Kommentarende, die nach dem Entfernen von Tags übrig bleiben. */
function tidyComments(lines) {
  return lines.filter((line, index) => !(/^\s*\*\s*$/.test(line.t) && /^\s*\*\/\s*$/.test(lines[index + 1]?.t ?? '')));
}

/** Löst alle Marker einer Datei auf. */
function resolveFile(text, file, course, stage, report, found) {
  const courses = includedCourses(course);
  const newline = text.includes('\r\n') ? '\r\n' : '\n';
  let lines = text.split(/\r?\n/).map((t, index) => ({ t, n: index + 1 }));

  lines = resolveHeader(lines, file, course, courses, stage, report, found);
  if (lines === null) return null;
  lines = resolveWorkshopBlocks(lines, file, courses, report);
  lines = resolveExercises(lines, file, course, stage, report, found);
  // Entfernte Blöcke hinterlassen doppelte Leerzeilen: auf eine kürzen
  lines = lines.filter((line, index) => !(line.t.trim() === '' && lines[index - 1]?.t.trim() === ''));
  return lines.map((line) => line.t).join(newline);
}

/* Kursdateien (tools/workshop-files.json) */

function loadWorkshopFiles() {
  const file = path.join(ROOT, 'tools/workshop-files.json');
  if (!fs.existsSync(file)) return {};
  const config = JSON.parse(fs.readFileSync(file, 'utf8'));
  delete config.$comment;
  return config;
}

/** Ist die Datei (relativ zur App) einem Kurs vorbehalten, den der Export nicht enthält? */
function isExcludedFile(relative, courses, workshopFiles) {
  return Object.entries(workshopFiles).some(
    ([owner, { files = [] }]) =>
      !courses.has(owner) && files.some((glob) => globToRegExp(glob).test(relative)),
  );
}

/* Spätere Umzüge (tools/workshop-paths.json) */

/**
 * Regeln für Dateien, die erst mit einer Aufgabe an ihren Platz im Referenzprojekt umziehen.
 *
 * @remarks
 * Beispiel: Die UI-Bausteine der Nuxt-App liegen in `layers/ui/app/`. Die Teilnehmer
 * verschieben sie aber erst in Aufgabe 21 dorthin, vorher gehören sie nach `app/`.
 *
 * @returns Regeln des Kurses mit gelesener Aufgabennummer
 */
function loadPathRules(course, report) {
  const file = path.join(ROOT, 'tools/workshop-paths.json');
  if (!fs.existsSync(file)) return [];
  const rules = JSON.parse(fs.readFileSync(file, 'utf8'))[course] ?? [];
  return rules.flatMap((rule) => {
    const exercise = parseExerciseId(rule.before ?? '');
    // Ordner auf beiden Seiten, sonst entstünden Pfade wie `appcomponents/…`
    const sameKind = rule.from?.endsWith('/') === rule.to?.endsWith('/');
    if (exercise?.course === course && rule.from && rule.to && sameKind) return [{ ...rule, exercise }];
    report(new Error(`tools/workshop-paths.json: ungültige Regel für „${course}“: ${JSON.stringify(rule)}`));
    return [];
  });
}

/** Pfad einer Datei in diesem Stand; ohne passende Regel unverändert. */
function resolvePath(relative, rules, course, stage) {
  for (const { exercise, from, to } of rules) {
    if (isSolved(exercise, course, stage)) continue;
    if (from.endsWith('/') ? relative.startsWith(from) : relative === from) {
      return to + relative.slice(from.length);
    }
  }
  return relative;
}

/** Entfernt Scripts, Nx-Targets, Pakete und Schlüssel fremder Kurse aus der `package.json`. */
function filterPackageJson(text, courses, workshopFiles) {
  const pkg = JSON.parse(text);
  for (const [owner, { packageJson = {} }] of Object.entries(workshopFiles)) {
    if (courses.has(owner)) continue;
    for (const name of packageJson.scripts ?? []) delete pkg.scripts?.[name];
    for (const name of packageJson.nxTargets ?? []) delete pkg.nx?.targets?.[name];
    for (const name of packageJson.dependencies ?? []) {
      delete pkg.dependencies?.[name];
      delete pkg.devDependencies?.[name];
    }
    for (const name of packageJson.keys ?? []) delete pkg[name];
  }
  return `${JSON.stringify(pkg, null, 2)}\n`;
}

/* Export */

/**
 * Erzeugt einen Stand eines Kurses.
 *
 * @returns Gefundene Aufgaben und Fehler
 */
function exportStage(course, stage, { outDir, write }) {
  const app = COURSES[course];
  const courses = includedCourses(course);
  const workshopFiles = loadWorkshopFiles();
  const appPrefix = `apps/${app}/`;
  const errors = [];
  const found = [];
  const report = (error) => errors.push(error.message);
  const pathRules = loadPathRules(course, report);
  /** Zielpfad → Quelldatei, um doppelte Ziele zu erkennen. */
  const targets = new Map();
  let written = 0;
  let skipped = 0;

  for (const entry of listAppFiles(app)) {
    const relative = entry.file.slice(appPrefix.length);
    if (isExcludedFile(relative, courses, workshopFiles)) {
      skipped++;
      continue;
    }

    let content = readFile(entry);
    const extension = path.extname(relative);

    if (TEXT_EXTENSIONS.has(extension)) {
      const resolved = resolveFile(content.toString('utf8'), entry.file, course, stage, report, found);
      if (resolved === null) {
        skipped++;
        continue;
      }
      content = resolved;
    } else if (relative === 'package.json') {
      content = filterPackageJson(content.toString('utf8'), courses, workshopFiles);
    }

    // Vorher: immer derselbe Pfad wie im Referenzprojekt
    // const target = path.join(outDir, relative);
    const targetPath = resolvePath(relative, pathRules, course, stage);
    if (targets.has(targetPath)) {
      report(new Error(`${entry.file}: im Stand „${stage.name}“ gibt es ${targetPath} schon (aus ${targets.get(targetPath)})`));
      skipped++;
      continue;
    }
    targets.set(targetPath, entry.file);

    if (write) {
      const target = path.join(outDir, targetPath);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, content);
    }
    written++;
  }

  // Aufgabenblätter des Kurses beilegen (labs/<kurs>/ → labs/)
  const labs = path.join(ROOT, 'labs', course);
  if (write && fs.existsSync(labs)) fs.cpSync(labs, path.join(outDir, 'labs'), { recursive: true });

  return { errors, found, written, skipped };
}

/** Lösungsstände eines Kurses aus den gefundenen Aufgaben. */
function stagesFor(course, found, withSubtasks) {
  const own = found.filter((exercise) => exercise.course === course);
  const stages = new Map();
  for (const exercise of own.sort((a, b) => a.major - b.major || (a.minor ?? 99) - (b.minor ?? 99))) {
    const key = `${exercise.major}`;
    if (!stages.has(key) || exercise.minor === null) stages.set(key, { stage: key, title: exercise.title });
    if (withSubtasks && exercise.minor !== null) {
      stages.set(`${exercise.major}.${exercise.minor}`, { stage: `${exercise.major}.${exercise.minor}`, title: exercise.title });
    }
  }
  return [...stages.values()];
}

function printErrors(errors) {
  const unique = [...new Set(errors)];
  for (const error of unique) console.error(`  ✗ ${error}`);
  return unique.length;
}

/* Kommandozeile */

function parseArgs(argv) {
  const args = { out: 'dist/workshops' };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--check') args.check = true;
    else if (arg === '--list') args.list = true;
    else if (arg === '--subtasks') args.subtasks = true;
    else if (arg === '--help' || arg === '-h') args.help = true;
    else if (['--course', '--stage', '--stages', '--out'].includes(arg)) args[arg.slice(2)] = argv[++i];
    else throw new Error(`Unbekannte Option „${arg}“ (--help zeigt die Optionen)`);
  }
  return args;
}

function main() {
  const args = parseArgs(process.argv.slice(2));

  if (args.help || (!args.check && !args.course)) {
    console.log(`Workshop-Export

  node tools/export-workshop.mjs --check [--course <kurs>]
  node tools/export-workshop.mjs --course <kurs> [--stage main|final|solution-<N>[.<M>]] [--out <ordner>]
  node tools/export-workshop.mjs --course <kurs> --stages all [--subtasks]
  node tools/export-workshop.mjs --course <kurs> --list

Kurse: ${Object.keys(COURSES).join(', ')}`);
    return 0;
  }

  // Prüfen: jeden Kurs im Endstand auflösen, ohne zu schreiben
  if (args.check) {
    const errors = [];
    // Mit --course nur diesen Kurs prüfen, sonst alle
    for (const course of args.course ? [args.course] : Object.keys(COURSES)) {
      if (!COURSES[course]) throw new Error(`Unbekannter Kurs „${course}“ (${Object.keys(COURSES).join(', ')})`);
      if (!fs.existsSync(path.join(ROOT, 'apps', COURSES[course]))) continue;
      for (const stageName of ['main', 'final']) {
        errors.push(...exportStage(course, parseStage(stageName), { write: false }).errors);
      }
    }
    const total = printErrors(errors);
    console.log(total ? `\n${total} Fehler` : 'Alle Marker in Ordnung.');
    return total ? 1 : 0;
  }

  const course = args.course;
  if (!COURSES[course]) throw new Error(`Unbekannter Kurs „${course}“ (${Object.keys(COURSES).join(', ')})`);

  if (args.list) {
    const { errors, found } = exportStage(course, parseStage('final'), { write: false });
    const own = found.filter((exercise) => exercise.course === course);
    if (own.length === 0) console.log(`Keine Aufgaben für ${course}.`);
    for (const exercise of own.sort((a, b) => a.major - b.major || (a.minor ?? 0) - (b.minor ?? 0))) {
      console.log(`${exercise.id.padEnd(24)} ${exercise.title.padEnd(40)} ${exercise.file}:${exercise.line}${exercise.wholeFile ? ' (ganze Datei)' : ''}`);
    }
    return printErrors(errors) ? 1 : 0;
  }

  let stages;
  if (args.stages === 'all') {
    const { found } = exportStage(course, parseStage('final'), { write: false });
    stages = [
      parseStage('main'),
      ...stagesFor(course, found, args.subtasks).map(({ stage, title }) => {
        const parsed = parseStage(stage);
        return { ...parsed, name: `${parsed.name}${title ? `-${slugify(title)}` : ''}` };
      }),
      parseStage('final'),
    ];
  } else {
    stages = [parseStage(args.stage ?? 'final')];
  }

  let failed = false;
  for (const stage of stages) {
    const outDir = path.resolve(ROOT, args.out, course, stage.name);
    fs.rmSync(outDir, { recursive: true, force: true });
    const { errors, written, skipped } = exportStage(course, stage, { outDir, write: true });
    console.log(`${course} · ${stage.name}: ${written} Dateien → ${path.relative(ROOT, outDir)} (${skipped} ausgelassen)`);
    if (printErrors(errors)) failed = true;
  }
  return failed ? 1 : 0;
}

try {
  process.exitCode = main();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
