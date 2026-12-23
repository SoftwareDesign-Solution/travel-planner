/**
 * AppHeader – Kopfzeile mit Logo, Hauptnavigation und Konto-Bereich.
 *
 * @remarks
 * Gleich für Katalog, Wishlist und Reisen; nur der rechte Bereich wechselt mit dem
 * Login-Status: Angemeldet erscheinen „Ziel hinzufügen“ und das Benutzermenü,
 * sonst Anmelden und Registrieren. Den Status liest der Header aus dem Auth-Slice.
 * „Ziel hinzufügen“ öffnet das Modal für eigene Wishlist-Einträge.
 */

/* Imports */
import { useState } from 'react';
import { Link, NavLink } from 'react-router';

import { useAppSelector } from '@/app/store';
import { selectCurrentUser, selectIsAuthenticated, UserMenu } from '@/features/auth';
import { AddWishlistEntryDialog } from '@/features/wishlist';

/* Constants */

/* Interfaces / Types */

/* Props */

/* Functions */

/** Klassen für Navigationslinks; der aktive Link bekommt den Unterstrich aus dem Entwurf. */
function navLinkClassName({ isActive }: { isActive: boolean }) {
  return isActive
    ? 'focus-ring rounded-t border-b-2 border-coral pb-1 text-ink'
    : 'focus-ring rounded border-b-2 border-transparent pb-1 hover:text-ink';
}

/* Component */
export function AppHeader() {
  /* Hooks (Store, Router, Formulare, Custom Hooks) */
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const user = useAppSelector(selectCurrentUser);

  /* State */
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);

  /* Derived Values */

  /* Functions / Event Handlers */

  /* Effects */

  /* Render */
  return (
    <header className="border-b border-line bg-white">
      <div className="page-container flex items-center justify-between py-5">
        <div className="flex items-baseline gap-6">
          {/* <a
            href="/destinations"
            aria-label="Travel Planner – Startseite"
            className="focus-ring rounded"
          > */}
          <Link to="/destinations" aria-label="TravelPlanner – Startseite" className="focus-ring rounded">
            <span className="font-display text-2xl">
              Travel<span className="italic text-coral">Planner</span>
            </span>
          </Link>
          {/* </a> */}

          <nav
            aria-label="Hauptnavigation"
            className="flex gap-5 text-sm font-medium text-ink-soft"
          >
            {/* <a href="/destinations" className="focus-ring rounded">
              Ziele entdecken
            </a> */}
            <NavLink to="/destinations" className={navLinkClassName}>
              Ziele entdecken
            </NavLink>
            {/* <a href="/wishlist" className="focus-ring rounded"> */}
            <NavLink to="/wishlist" className={navLinkClassName}>
              Meine Wishlist
              {/* Hinweis nur ohne Anmeldung */}
              {!isAuthenticated && (
                <span className="ml-1.5 rounded bg-shell px-1.5 py-0.5 font-mono text-[10px] text-ink-mute">
                  Login nötig
                </span>
              )}
            </NavLink>
            {/* </a> */}
            {/* Ab Phase 11: geplante Reisen, wie die Wishlist nur mit Anmeldung */}
            <NavLink to="/trips" className={navLinkClassName}>
              Meine Reisen
              {!isAuthenticated && (
                <span className="ml-1.5 rounded bg-shell px-1.5 py-0.5 font-mono text-[10px] text-ink-mute">
                  Login nötig
                </span>
              )}
            </NavLink>
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Vor dem Auth-State: beide Zustände gleichzeitig sichtbar
          Eingeloggt:
          <>
            <button type="button" className="btn-primary">
              + Ziel hinzufügen
            </button>
            <button
              type="button"
              aria-label="Konto"
              className="grid size-9 place-items-center rounded-full bg-teal-soft text-xs font-semibold text-teal-ink"
            >
              TP
            </button>
          </>

          Ausgeloggt:
          <>
            <Link to="/login" className="btn-ghost">
              Anmelden
            </Link>
            <Link to="/register" className="btn-primary">
              Registrieren
            </Link>
          </>
          */}

          {isAuthenticated && user ? (
            <>
              {/* <button type="button" className="btn-primary">
                + Ziel hinzufügen
              </button> */}
              <button
                type="button"
                onClick={() => setIsAddDialogOpen(true)}
                className="btn-primary cursor-pointer"
              >
                + Ziel hinzufügen
              </button>
              <UserMenu user={user} />
              <AddWishlistEntryDialog
                open={isAddDialogOpen}
                onClose={() => setIsAddDialogOpen(false)}
              />
            </>
          ) : (
            <>
              <Link to="/login" className="btn-ghost">
                Anmelden
              </Link>
              <Link to="/register" className="btn-primary">
                Registrieren
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
