/**
 * Auth-Guard – schützt Routen mit `meta.requiresAuth`, sonst Umleitung zum Login.
 *
 * @remarks
 * Globaler Navigation Guard (`router.beforeEach`, React: `ProtectedRoutes` als
 * pfadlose Layout-Route). Ohne Anmeldung geht es zu `/login`; die aufgerufene
 * Adresse steht im Query-Parameter `redirect`. Nach Login oder Registrierung
 * führt die Seite dorthin zurück. Anders als der React-State übersteht der
 * Query-Parameter auch ein Neuladen der Login-Seite.
 */

/* Imports */
import type { LocationQuery, NavigationGuard } from 'vue-router';

// Basics: Sitzung direkt aus dem Browser
// import { loadSession } from '@/utils/auth-storage';

import { useAuthStore } from '../store/auth.store';

/* Interfaces / Types */

// Typen: `meta.requiresAuth` ist in allen Routen bekannt und geprüft
declare module 'vue-router' {
  interface RouteMeta {
    /** Route nur mit Anmeldung erreichbar. */
    requiresAuth?: boolean;
  }
}

/* Constants */

/** Ziel nach der Anmeldung, wenn keine Adresse übergeben wurde. */
const DEFAULT_REDIRECT = '/destinations';

/* Functions */

/**
 * Liest das Rücksprungziel aus der Query der Login- bzw. Registrierungsseite.
 *
 * @remarks
 * Nur interne Pfade (`/…`, nicht `//…`) werden übernommen. So kann ein
 * präparierter Link wie `/login?redirect=https://…` nicht auf eine fremde
 * Seite weiterleiten (Open Redirect).
 *
 * @param query - Query der aktuellen Route
 * @returns Interner Pfad oder `/destinations`
 */
export function getRedirectTarget(query: LocationQuery): string {
  const redirect = query.redirect;
  return typeof redirect === 'string' && redirect.startsWith('/') && !redirect.startsWith('//')
    ? redirect
    : DEFAULT_REDIRECT;
}

/**
 * Prüft vor jeder Navigation die Anmeldung.
 *
 * @remarks
 * `to.meta` enthält auch die `meta`-Werte der Eltern-Routen; eine Eltern-Route
 * mit `requiresAuth` schützt also alle Kinder (wie die Layout-Route in React).
 * Basics ohne Store: angemeldet ist, wer eine gültige Sitzung im Browser hat
 * (`loadSession` verwirft abgelaufene Sitzungen selbst).
 */
export const authGuard: NavigationGuard = (to) => {
  if (!to.meta.requiresAuth) return true;

  // Basics: Sitzung direkt aus dem Browser lesen
  // if (loadSession()) return true;

  // Advanced: Anmeldestatus aus dem Pinia-Store
  const authStore = useAuthStore();
  if (authStore.isAuthenticated) return true;

  // `fullPath` enthält Query und Hash (React: pathname + search + hash)
  return { name: 'login', query: { redirect: to.fullPath } };
};
