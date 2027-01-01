/**
 * Kurse und ihre Apps.
 *
 * @remarks
 * Einzige Stelle für die Zuordnung Kurs → App (vorher `COURSES` und `INCLUDES`
 * im Export-Skript). Das Plugin legt daraus die Targets an, der Export prüft
 * damit die Kurs-Kennungen in den Markern.
 */

/** Kurse je App (Ordnername unter `apps/`). */
export const DEFAULT_COURSES: Record<string, string[]> = {
  'travel-planner-react': ['react-basics', 'react-advanced', 'storybook-react'],
  'travel-planner-vue': ['vue-basics', 'vue-advanced'],
  'travel-planner-next': ['next'],
  'travel-planner-nuxt': ['nuxt'],
};

/** Kurse, deren Blöcke und Dateien ein Export zusätzlich enthält. */
export const INCLUDES: Record<string, string[]> = {
  'storybook-react': ['react-advanced'],
};

/** GitHub-Organisation der Workshop-Repositories. */
const GITHUB_OWNER = 'SoftwareDesign-Solution';

/** Workshop-Repository je Kurs (Repo-Name = Ordnername nach dem Klonen, siehe ROADMAP Phase 15). */
export const REPOSITORIES: Record<string, string> = {
  'react-basics': `${GITHUB_OWNER}/travel-planner-react-basics`,
  'react-advanced': `${GITHUB_OWNER}/travel-planner-react-advanced`,
  'storybook-react': `${GITHUB_OWNER}/travel-planner-storybook`,
  'vue-basics': `${GITHUB_OWNER}/travel-planner-vue-basics`,
  'vue-advanced': `${GITHUB_OWNER}/travel-planner-vue-advanced`,
  next: `${GITHUB_OWNER}/travel-planner-next`,
  nuxt: `${GITHUB_OWNER}/travel-planner-nuxt`,
};

/** Alle bekannten Kurs-Kennungen. */
export const KNOWN_COURSES = new Set(Object.values(DEFAULT_COURSES).flat());

/**
 * Kennung für Code, den nur das Referenzprojekt braucht, z. B. wegen Nx.
 *
 * @remarks
 * `@workshop-begin reference` … `@workshop-end` bzw. `@workshop reference` im
 * Datei-Header: Der Block bzw. die Datei fehlt in jedem Export.
 */
export const REFERENCE = 'reference';

/**
 * Prüft den Kurs eines Markers.
 *
 * @remarks
 * Ein Kurs einer anderen App gilt sonst still als fremd: Die Aufgabe fehlt in
 * der Liste, und ihre Lösung steht schon in `main`.
 *
 * @param file Pfad ab Workspace-Root, z. B. `apps/travel-planner-next/src/app/page.tsx`
 * @returns Meldung oder `null`, wenn der Kurs passt
 */
export function checkCourse(file: string, course: string): string | null {
  if (course === REFERENCE) return null;
  if (!KNOWN_COURSES.has(course)) return `unbekannter Kurs „${course}“`;
  const app = /^apps\/([^/]+?)(?:-e2e)?\//.exec(file)?.[1];
  const own = app ? DEFAULT_COURSES[app] : undefined;
  return own && !own.includes(course) ? `Kurs „${course}“ gehört nicht zu ${app} (${own.join(', ')})` : null;
}

/** Kurse, die ein Export enthält (z. B. storybook-react → auch react-advanced). */
export function includedCourses(course: string): Set<string> {
  return new Set([course, ...(INCLUDES[course] ?? [])]);
}
