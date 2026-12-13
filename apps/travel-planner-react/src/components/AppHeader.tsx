/**
 * AppHeader – Kopfzeile mit Logo, Hauptnavigation und Konto-Bereich.
 *
 * @remarks
 * Gleich für Katalog und Wishlist; nur der rechte Bereich wechselt mit dem
 * Login-Status. Bis Phase 8 sind beide Zustände sichtbar, die Bedingung
 * folgt mit der Authentifizierung.
 */

/* Imports */
import { Link, NavLink } from 'react-router';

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

  /* State */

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
          <Link to="/destinations" aria-label="Travel Planner – Startseite" className="focus-ring rounded">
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
              <span className="ml-1.5 rounded bg-shell px-1.5 py-0.5 font-mono text-[10px] text-ink-mute">
                Login nötig
              </span>
            </NavLink>
            {/* </a> */}
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Eingeloggt – Bedingung folgt in Phase 8 */}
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

          {/* Ausgeloggt – Bedingung folgt in Phase 8 */}
          <>
            {/* <button type="button" className="btn-ghost">
              Anmelden
            </button>
            <button type="button" className="btn-primary">
              Registrieren
            </button> */}
            <Link to="/login" className="btn-ghost">
              Anmelden
            </Link>
            <Link to="/register" className="btn-primary">
              Registrieren
            </Link>
          </>
        </div>
      </div>
    </header>
  );
}
