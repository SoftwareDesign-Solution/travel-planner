/**
 * Auth-Middleware – schützt alle Seiten der Route Group `(protected)`.
 *
 * @remarks
 * Globale Middleware (Endung `.global.ts`) läuft vor jedem Seitenwechsel, auch
 * beim Server-Rendern. Nuxt schreibt die Route Groups einer Seite in
 * `to.meta.groups`; liegt die Seite in `(protected)`, braucht sie eine
 * Anmeldung. Ohne Sitzung geht es zum Login, die gewünschte Seite steht als
 * `?redirect=` dabei und Login bzw. Registrierung führen dorthin zurück.
 *
 * Die Middleware schützt nur die Seiten. Die Daten schützen die Server-Routen
 * selbst mit `requireUserSession` – eine Middleware im Browser lässt sich
 * umgehen (Vue: `authGuard` mit `meta.requiresAuth`, Next.js: Layout von
 * `(protected)` mit `requireUser`).
 *
 * Vor Phase 11b: `app/middleware/auth.global.ts`.
 */

export default defineNuxtRouteMiddleware((to) => {
  if (!to.meta.groups?.includes('protected')) return;

  const { loggedIn } = useUserSession();
  if (loggedIn.value) return;

  // `fullPath` enthält Query und Hash
  return navigateTo({ path: '/login', query: { redirect: to.fullPath } });
});
