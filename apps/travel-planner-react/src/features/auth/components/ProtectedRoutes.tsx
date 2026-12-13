/**
 * ProtectedRoutes – prüft die Anmeldung für geschützte Routen, sonst Umleitung zum Login.
 *
 * @remarks
 * Pfadlose Layout-Route um alle geschützten Seiten. Ohne Anmeldung leitet sie
 * auf `/login` um und merkt sich die aufgerufene Adresse in `state.from`; nach
 * dem Login führt die Login-Seite dorthin zurück. Mit Anmeldung rendert sie die
 * Seite über `<Outlet />`. Funktioniert im Data und im Declarative Mode.
 */

/* Imports */
import { Navigate, Outlet, useLocation } from 'react-router';

import { useAppSelector } from '@/app/store';

import { selectIsAuthenticated } from '../store/auth.slice';

/* Interfaces / Types */

/** Router-State beim Umleiten zum Login. */
export interface RedirectState {
  /** Ursprünglich aufgerufene Adresse inkl. Query und Hash. */
  from?: string;
}

/* Component */
export function ProtectedRoutes() {
  /* Hooks (Store, Router, Formulare, Custom Hooks) */
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const location = useLocation();

  /* Render */
  if (!isAuthenticated) {
    const state: RedirectState = {
      from: `${location.pathname}${location.search}${location.hash}`,
    };
    return <Navigate to="/login" replace state={state} />;
  }

  return <Outlet />;
}
