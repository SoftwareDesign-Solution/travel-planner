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

/** Alle bekannten Kurs-Kennungen. */
export const KNOWN_COURSES = new Set(Object.values(DEFAULT_COURSES).flat());

/** Kurse, die ein Export enthält (z. B. storybook-react → auch react-advanced). */
export function includedCourses(course: string): Set<string> {
  return new Set([course, ...(INCLUDES[course] ?? [])]);
}
