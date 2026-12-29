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

/** Kurse, die ein Export enthält (z. B. storybook-react → auch react-advanced). */
export function includedCourses(course: string): Set<string> {
  return new Set([course, ...(INCLUDES[course] ?? [])]);
}
