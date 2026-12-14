/**
 * LogoutPage – meldet unter `/logout` ab und führt zum Katalog.
 *
 * @remarks
 * Abmelden als eigene Route statt im Klick-Handler: `/logout` liegt außerhalb
 * von `ProtectedRoutes`. Wenn diese Seite gerendert ist, ist eine geschützte
 * Seite (z. B. `/wishlist`) sicher verlassen – `ProtectedRoutes` kann nicht mehr
 * auf das Abmelden reagieren und zum Login umleiten. Die Seite zeigt nichts an;
 * `replace` hält `/logout` aus dem Browserverlauf heraus.
 */

/* Imports */
import { useEffect } from 'react';
import { Navigate } from 'react-router';

import { useAppDispatch } from '@/app/store';

import { logoutUser } from '../store/auth.slice';

/* Component */
export function LogoutPage() {
  /* Hooks (Store, Router, Formulare, Custom Hooks) */
  const dispatch = useAppDispatch();

  /* Effects */
  useEffect(() => {
    // Sitzung im Speicher löschen und Zustand zurücksetzen (`sessionEnded`)
    dispatch(logoutUser());
  }, [dispatch]);

  /* Render */
  return <Navigate to="/destinations" replace />;
}
