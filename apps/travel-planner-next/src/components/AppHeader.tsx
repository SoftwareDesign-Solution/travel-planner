/**
 * AppHeader – Kopfzeile mit Logo, Hauptnavigation und Konto-Bereich.
 *
 * @remarks
 * Gleich für Katalog und Wishlist; nur der rechte Bereich wechselt mit dem
 * Login-Status: Angemeldet erscheinen „Ziel hinzufügen“ und das Benutzermenü,
 * sonst Anmelden und Registrieren. Den Status liest der Header aus dem Auth-Slice.
 * „Ziel hinzufügen“ öffnet das Modal für eigene Wishlist-Einträge.
 */

/* Imports */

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
          <a
            aria-label="Travel Planner – Startseite"
            className="focus-ring rounded"
          >
            <span className="font-display text-2xl">
              Travel<span className="italic text-coral">Planner</span>
            </span>
          </a>

          <nav
            aria-label="Hauptnavigation"
            className="flex gap-5 text-sm font-medium text-ink-soft"
          >
            <a className="focus-ring rounded">
              Ziele entdecken
            </a>
            <a href="/wishlist" className="focus-ring rounded">
              Meine Wishlist
              {/* Hinweis nur ohne Anmeldung */}
                <span className="ml-1.5 rounded bg-shell px-1.5 py-0.5 font-mono text-[10px] text-ink-mute">
                  Login nötig
                </span>
              
            </a>
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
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

          <>
            <a href="/login" className="btn-ghost">
              Anmelden
            </a>
            <a href="/register" className="btn-primary">
              Registrieren
            </a>
          </>
          
        </div>
      </div>
    </header>
  );
}
