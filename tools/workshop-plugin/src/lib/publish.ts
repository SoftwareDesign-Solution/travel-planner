/**
 * Workshop-Stände als Branches ins Workshop-Repository übertragen.
 *
 * @remarks
 * Baut aus den Ständen eines Kurses ein frisches Git-Repository. Jeder Stand
 * ist ein Commit auf dem vorherigen und bekommt einen eigenen Branch:
 *
 * ```text
 * main ── solution-1-… ── solution-2-… ── …
 * ```
 *
 * So zeigt `git diff solution-1-… solution-2-…` genau die Lösung von Aufgabe 2.
 * `final` entfällt: Mit der letzten Aufgabe sind alle gelöst.
 *
 * Der Termin-Tag liegt auf dem letzten Stand. Über ihn bleiben alle Stände
 * eines Termins erreichbar, auch wenn der nächste Lauf die Branches überschreibt.
 */

/* Imports */
import { execFileSync } from 'node:child_process';
import { mkdirSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join, resolve } from 'node:path';

import { CONFIG_FOLDER } from './config';
import { REPOSITORIES } from './courses';
import { exportStage, type ExportTarget, listStages, type NamedStage } from './export';
import { added, changed, highlight, logErrors, logNote, logSuccess, muted, removed } from './log';

/* Interfaces / Types */

/** Optionen für {@link runPublish} (siehe `schema.json` des Executors). */
export interface PublishOptions {
  course: string;
  push?: boolean;
  tag?: string;
  subtasks?: boolean;
  repository?: string;
  out?: string;
}

/** Lokaler Branch mit seinem Commit. */
export interface Branch {
  name: string;
  sha: string;
}

/** Was ein Push am Workshop-Repository ändert. */
export interface PushPlan {
  /** Argumente für `git push` nach der Adresse. */
  refspecs: string[];
  /** Erwarteter Stand auf GitHub; hat ihn jemand geändert, lehnt Git den Push ab. */
  leases: string[];
  /** Lesbare Zeilen für die Ausgabe. */
  summary: string[];
}

/* Konstanten */

const MAX_BUFFER = 64 * 1024 * 1024;

const RE_TAG = /^\d{4}-\d{2}-\d{2}$/;
const RE_STALE_BRANCH = /^refs\/heads\/(solution-.+)$/;

/** Übrig gebliebene Marker, auch in Dateien, die der Export nicht auflöst (z. B. Markdown). */
const RE_MARKER = /@(?:workshop-(?:begin|end)|exercise-(?:begin|end|starter)|solution-(?:start|end)|workshop\s+[a-z]+(?:-[a-z]+)*\s*(?:\*\/|$)|exercise\s+[a-z-]+\/\d)/m;

/** Dateien, die nie in ein öffentliches Repository gehören. */
const RE_FORBIDDEN = /^\.env(?!\.example$)(?:\..+)?$|\.(?:zip|7z|pem|key|pfx)$/i;

/** Verweise auf den Nx-Workspace, mit denen ein eigenständiges Projekt nicht baut. */
// Vorher: jede tsconfig.base.json; der Export legt sie inzwischen in jeden Stand
const RE_WORKSPACE = /\.\.\/tsconfig\.base\.json|\.\.\/\.\.\/eslint\.config|@nx\/|\bnx run\b/;

/* Git */

/** Führt Git aus und liefert die Ausgabe; Fehler enthalten die Meldung von Git. */
function git(cwd: string, args: string[]): string {
  const env: NodeJS.ProcessEnv = { ...process.env, GIT_TERMINAL_PROMPT: '0' };
  // Aus einem Git-Hook gestartet, zeigten diese Variablen auf das Referenz-Repo
  for (const name of ['GIT_DIR', 'GIT_WORK_TREE', 'GIT_INDEX_FILE']) delete env[name];
  try {
    return execFileSync('git', args, {
      cwd, env, encoding: 'utf8', maxBuffer: MAX_BUFFER, stdio: ['ignore', 'pipe', 'pipe'],
    }).trimEnd();
  } catch (error) {
    const stderr = (error as { stderr?: string }).stderr?.trim();
    throw new Error(`git ${args[0]}: ${stderr || (error as Error).message}`, { cause: error });
  }
}

/** Git-Adresse aus `<owner>/<name>`; andere Angaben bleiben unverändert. */
export function toRemoteUrl(repository: string): string {
  return /^[\w.-]+\/[\w.-]+$/.test(repository) ? `https://github.com/${repository}.git` : repository;
}

/** Adresse ohne Protokoll, Anmeldung und `.git`, um zwei Repositories zu vergleichen. */
export function normalizeUrl(url: string): string {
  return url
    .trim()
    .replace(/^[a-z+]+:\/\//i, '')
    .replace(/^[^/@]+@/, '')
    .replace(/^([^/:]+):(?!\d+\/)/, '$1/')
    .replace(/\/+$/, '')
    .replace(/\.git$/i, '')
    .toLowerCase();
}

/** Branches und Tags des Workshop-Repositories (Ref → Commit). */
function readRemoteRefs(cwd: string, url: string): Map<string, string> {
  const output = git(cwd, ['ls-remote', '--heads', '--tags', url]);
  return new Map(
    output
      .split('\n')
      .filter(Boolean)
      .map((line) => {
        const [sha, ref] = line.split('\t');
        return [ref, sha] as const;
      }),
  );
}

/* Prüfungen */

/** Alle Dateien eines Ordners relativ dazu, ohne `.git`. */
function listFiles(folder: string, prefix = ''): string[] {
  return readdirSync(join(folder, prefix), { withFileTypes: true }).flatMap((entry) => {
    const relative = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (relative === '.git') return [];
    return entry.isDirectory() ? listFiles(folder, relative) : [relative];
  });
}

/** Sucht in einem exportierten Stand, was nicht veröffentlicht werden darf. */
export function findProblems(folder: string): string[] {
  const problems: string[] = [];
  for (const file of listFiles(folder)) {
    if (RE_FORBIDDEN.test(basename(file))) {
      problems.push(`${file}: darf nicht veröffentlicht werden`);
      continue;
    }
    const path = join(folder, file);
    if (statSync(path).size > 1024 * 1024) continue;
    const text = readFileSync(path, 'utf8');
    // Binärdateien (Bilder, Schriften) enthalten Nullbytes
    if (text.includes('\0')) continue;
    if (RE_MARKER.test(text)) problems.push(`${file}: enthält noch Workshop-Marker`);
    // Nur Konfiguration im Projekt-Root; auskommentierte Zeilen („Vorher: …“) stören nicht
    const active = text.replace(/^\s*\/\/.*$/gm, '');
    if (!file.includes('/') && /\.(?:json|[cm]?[jt]s)$/.test(file) && RE_WORKSPACE.test(active)) {
      problems.push(`${file}: verweist noch auf den Nx-Workspace (Schritt 3 des Exports)`);
    }
    if (file === 'package.json' && /"catalog:/.test(text)) {
      problems.push('package.json: „catalog:“ statt echter Versionen, npm install schlägt fehl (Schritt 3 des Exports)');
    }
  }
  return problems;
}

/**
 * Nicht committete Änderungen an allem, was in den Export einfließt.
 *
 * @remarks
 * Der Export liest den Arbeitsstand samt unversionierter Dateien. Änderungen
 * an anderen Apps stören dagegen nicht.
 */
function findUncommitted({ root, appRoot }: ExportTarget, course: string): string[] {
  // Vorher: 'tools/workshop-files.json' und 'tools/workshop-paths.json'
  // package.json: Versionen der Werkzeuge
  const paths = [appRoot, `labs/${course}`, CONFIG_FOLDER, 'package.json'];
  return git(root, ['status', '--porcelain', '--untracked-files=all', '--', ...paths]).split('\n').filter(Boolean);
}

/* Lokales Repository */

/** Leert den Ordner bis auf `.git`, damit gelöschte Dateien im nächsten Stand fehlen. */
function clearWorktree(folder: string): void {
  for (const entry of readdirSync(folder)) {
    if (entry !== '.git') rmSync(join(folder, entry), { recursive: true, force: true, maxRetries: 5 });
  }
}

/** Commit-Nachricht eines Stands. */
function commitMessage(course: string, { stage, title }: NamedStage): string {
  if (stage.name === 'main') return `chore: starter project (${course})`;
  const number = `${stage.major}${Number.isFinite(stage.minor) ? `.${stage.minor}` : ''}`;
  return `feat: solution for exercise ${number}${title ? ` (${title})` : ''}`;
}

/**
 * Schreibt die Stände als aufeinanderfolgende Commits in ein neues Repository.
 *
 * @returns Branches in der Reihenfolge der Stände und gefundene Probleme
 */
export function buildRepository(
  target: ExportTarget,
  course: string,
  stages: NamedStage[],
  folder: string,
): { branches: Branch[]; problems: string[] } {
  const branches: Branch[] = [];
  const problems = new Set<string>();

  mkdirSync(folder, { recursive: true });
  git(folder, ['init', '--quiet', '--initial-branch=main']);
  // Zeilenenden im Repository immer LF; lange Pfade für Windows
  git(folder, ['config', 'core.autocrlf', 'input']);
  git(folder, ['config', 'core.safecrlf', 'false']);
  git(folder, ['config', 'core.longpaths', 'true']);

  for (const named of stages) {
    const { name } = named.stage;
    if (branches.length > 0) git(folder, ['switch', '--quiet', '--create', name]);
    clearWorktree(folder);
    const { errors } = exportStage(target, course, named.stage, { outDir: folder, write: true });
    for (const problem of [...errors, ...findProblems(folder)]) problems.add(problem);

    // --force: auch Dateien, die eine globale .gitignore ausschließt; verbotene meldet findProblems
    git(folder, ['add', '--all', '--force']);
    git(folder, ['commit', '--quiet', '--no-verify', '--allow-empty', '-m', commitMessage(course, named)]);
    branches.push({ name, sha: git(folder, ['rev-parse', 'HEAD']) });
  }
  return { branches, problems: [...problems] };
}

/* Push */

/** Vergleicht die lokalen Branches mit GitHub und plant den Push. */
export function planPush(branches: Branch[], remote: Map<string, string>, tag?: string): PushPlan {
  const plan: PushPlan = { refspecs: [], leases: [], summary: [] };
  const short = (sha: string) => sha.slice(0, 7);

  // Bewusst ohne „+“ vor dem Refspec: Das würde die Prüfung per --force-with-lease abschalten
  for (const { name, sha } of branches) {
    const ref = `refs/heads/${name}`;
    const current = remote.get(ref);
    plan.refspecs.push(`${ref}:${ref}`);
    plan.leases.push(`--force-with-lease=${ref}:${current ?? ''}`);
    // Vorher: plan.summary.push(current ? `überschreiben  ${name} (${short(current)} → ${short(sha)})` : `neu            ${name} (${short(sha)})`);
    plan.summary.push(
      current
        ? `${changed('überschreiben')}  ${name} ${muted(`(${short(current)} → ${short(sha)})`)}`
        : `${added('neu')}            ${name} ${muted(`(${short(sha)})`)}`,
    );
  }

  const names = new Set(branches.map(({ name }) => name));
  for (const [ref, sha] of remote) {
    const name = RE_STALE_BRANCH.exec(ref)?.[1];
    if (!name || names.has(name)) continue;
    plan.refspecs.push(`:${ref}`);
    plan.leases.push(`--force-with-lease=${ref}:${sha}`);
    // Vorher: plan.summary.push(`löschen        ${name} (${short(sha)})`);
    plan.summary.push(`${removed('löschen')}        ${name} ${muted(`(${short(sha)})`)}`);
  }

  if (tag) {
    plan.refspecs.push(`refs/tags/${tag}:refs/tags/${tag}`);
    // Vorher: plan.summary.push(`neuer Tag      ${tag} (auf ${branches.at(-1)?.name})`);
    plan.summary.push(`${highlight('neuer Tag')}      ${tag} ${muted(`(auf ${branches.at(-1)?.name})`)}`);
  }
  return plan;
}

/* Ablauf */

/** Prüft Optionen und Ziel; Fehler hier verhindern auch den Probelauf. */
function resolveRemote(target: ExportTarget, { course, push, tag, repository }: PublishOptions): string {
  const name = repository ?? REPOSITORIES[course];
  if (!name) throw new Error(`Kein Workshop-Repository für „${course}“ (src/lib/courses.ts)`);
  if (tag && (!RE_TAG.test(tag) || Number.isNaN(Date.parse(tag)))) throw new Error(`Ungültiger Termin „${tag}“ (Format JJJJ-MM-TT)`);
  if (push && !tag) throw new Error('Mit --push ist der Termin Pflicht, z. B. --tag 2027-01-20');

  const url = toRemoteUrl(name);
  const own = git(target.root, ['remote']).split('\n').filter(Boolean).map((remote) => git(target.root, ['remote', 'get-url', remote]));
  if (own.some((remote) => normalizeUrl(remote) === normalizeUrl(url))) {
    throw new Error(`${url} ist das Referenz-Repository und wird nicht überschrieben`);
  }
  return url;
}

/**
 * Veröffentlicht einen Kurs oder zeigt im Probelauf, was geschehen würde.
 *
 * @returns `true` ohne Fehler; im Probelauf `false`, wenn etwas den Push verhindern würde
 */
export function runPublish(target: ExportTarget, options: PublishOptions): boolean {
  try {
    return publish(target, options);
  } catch (error) {
    // Vorher: console.error(`  ✗ ${(error as Error).message}`);
    logErrors((error as Error).message);
    return false;
  }
}

function publish(target: ExportTarget, options: PublishOptions): boolean {
  const { course, push = false, subtasks, tag } = options;
  const url = resolveRemote(target, options);
  const problems = findUncommitted(target, course).map((line) => `nicht committet: ${line.trim()}`);

  // `final` entfällt: Im letzten Lösungsstand sind alle Aufgaben gelöst
  const stages = listStages(target, course, subtasks).filter(({ stage }) => stage.name !== 'final');
  if (stages.length === 1) problems.push(`Keine Aufgaben für ${course}: main enthielte schon die fertige Lösung`);

  // Temp-Ordner statt dist/: Das Referenz-Repo liegt in der Dropbox, die ein .git-Verzeichnis mit synchronisieren würde
  const folder = join(options.out ? resolve(target.root, options.out) : join(tmpdir(), 'travel-planner-publish'), course, 'repo');
  rmSync(folder, { recursive: true, force: true, maxRetries: 5 });
  const { branches, problems: found } = buildRepository(target, course, stages, folder);
  problems.push(...found);

  let remote = new Map<string, string>();
  try {
    remote = readRemoteRefs(folder, url);
  } catch (error) {
    problems.push(`${url} nicht erreichbar oder nicht vorhanden. Anlegen mit: gh repo create ${options.repository ?? REPOSITORIES[course]} --public\n    ${(error as Error).message}`);
  }
  if (tag && remote.has(`refs/tags/${tag}`)) problems.push(`Den Termin-Tag ${tag} gibt es schon`);

  const plan = planPush(branches, remote, tag);
  // Vorher: console.log(`${course} → ${url}`);
  console.log(`${highlight(course)} → ${url}`);
  for (const line of plan.summary) console.log(`  ${line}`);
  // Vorher: console.log(`Lokales Repository: ${folder}`);
  console.log(muted(`Lokales Repository: ${folder}`));

  if (problems.length > 0) {
    // Vorher:
    // console.error(`\n${push ? 'Nicht übertragen' : 'Das würde den Push verhindern'}:`);
    // for (const problem of problems) console.error(`  ✗ ${problem}`);
    logErrors(push ? 'Nicht übertragen' : 'Das würde den Push verhindern', problems);
    return false;
  }
  if (!push) {
    // Vorher: console.log('\nProbelauf, nichts übertragen. Zum Übertragen --push ergänzen.');
    logNote('Probelauf, nichts übertragen', 'Zum Übertragen --push ergänzen.');
    return true;
  }

  if (tag) git(folder, ['tag', '--no-sign', tag]);
  // --atomic: entweder alle Branches und der Tag oder nichts
  git(folder, ['push', '--no-verify', '--atomic', ...plan.leases, url, ...plan.refspecs]);
  // Vorher: console.log(`\nÜbertragen: ${branches.length} Branches, Tag ${tag}.`);
  logSuccess(`Übertragen: ${branches.length} Branches, Tag ${tag}`);
  return true;
}
