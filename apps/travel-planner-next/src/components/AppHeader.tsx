/**
 * AppHeader – Kopfzeile mit Logo, Hauptnavigation und Konto-Bereich.
 *
 * @remarks
 * Gleich für Katalog und Wishlist; nur der rechte Bereich wechselt mit dem
 * Login-Status: Angemeldet erscheinen „Ziel hinzufügen“ und das Benutzermenü,
 * sonst Anmelden und Registrieren. Den Status liest der Header aus dem Auth-Slice.
 * „Ziel hinzufügen“ öffnet das Modal für eigene Wishlist-Einträge. „KI-Vorschläge“ ist
 * immer da und führt ohne Anmeldung zum Login.
 *
 * Next.js: asynchrone Server Component. Den Benutzer liest sie direkt aus dem
 * Sitzungs-Cookie (`getCurrentUser`, pro Anfrage zwischengespeichert) – kein
 * Store, kein Laden im Browser (React: `selectIsAuthenticated` im Auth-Slice).
 * Logo und Konto-Links nutzen `next/link`; nur die Hauptnavigation braucht den
 * aktuellen Pfad ({@link NavLink}), nur das Menü Zustand ({@link UserMenu}) –
 * beides kleine Client-Komponenten.
 */

/* Imports */
import Link from 'next/link';

import { getCurrentUser } from '@/lib/session';

import { SuggestionsButton } from './suggestions/SuggestionsButton';
import { NavLink } from './ui/NavLink';
import { UserMenu } from './UserMenu';
import { AddWishlistEntryButton } from './wishlist/AddWishlistEntryButton';

/* Constants */

/* Interfaces / Types */

/* Props */

/* Functions */

// Jetzt in NavLink.tsx (braucht usePathname, also eine Client-Komponente):
// /** Klassen für Navigationslinks; der aktive Link bekommt den Unterstrich aus dem Entwurf. */
// function navLinkClassName({ isActive }: { isActive: boolean }) {
//   return isActive
//     ? 'focus-ring rounded-t border-b-2 border-coral pb-1 text-ink'
//     : 'focus-ring rounded border-b-2 border-transparent pb-1 hover:text-ink';
// }

/* Component */
export async function AppHeader() {
  /* Hooks (Store, Router, Formulare, Custom Hooks) */

  /* Daten */
  const user = await getCurrentUser();
  
  /* State */
  
  /* Derived Values */

  /* Functions / Event Handlers */

  /* Effects */

  /* Render */
  return (
    <header className="border-b border-line bg-white">
      {/* Vor Phase 11a: ohne Umbruch, auf dem Handy waren die Buttons rechts nicht erreichbar
      <div className="page-container flex items-center justify-between py-5">
        <div className="flex items-baseline gap-6">
      */}
      <div className="page-container flex flex-wrap items-center justify-between gap-x-6 gap-y-4 py-5">
        <div className="flex flex-wrap items-baseline gap-x-6 gap-y-3">
          {/* Vor der Verlinkung: Logo und Navigation ohne Ziel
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
                <span className="ml-1.5 rounded bg-shell px-1.5 py-0.5 font-mono text-[10px] text-ink-mute">
                  Login nötig
                </span>
            </a>
          </nav>
          */}
          <Link
            href="/destinations"
            aria-label="Travel Planner – Startseite"
            className="focus-ring rounded"
          >
            <span className="font-display text-2xl">
              Travel<span className="italic text-coral">Planner</span>
            </span>
          </Link>

          <nav
            aria-label="Hauptnavigation"
            className="flex gap-5 text-sm font-medium text-ink-soft"
          >
            <NavLink href="/destinations">Ziele entdecken</NavLink>
            <NavLink href="/wishlist">
              Meine Wishlist
              {/* Vor der Anmeldung: Hinweis immer sichtbar
              <span className="ml-1.5 rounded bg-shell px-1.5 py-0.5 font-mono text-[10px] text-ink-mute">
                Login nötig
              </span>
              */}
              {/* Hinweis nur ohne Anmeldung */}
              {!user && (
                <span className="ml-1.5 rounded bg-shell px-1.5 py-0.5 font-mono text-[10px] text-ink-mute">
                  Login nötig
                </span>
              )}
            </NavLink>
            {/* Ab Phase 11: geplante Reisen, wie die Wishlist nur mit Anmeldung */}
            <NavLink href="/trips">
              Meine Reisen
              {!user && (
                <span className="ml-1.5 rounded bg-shell px-1.5 py-0.5 font-mono text-[10px] text-ink-mute">
                  Login nötig
                </span>
              )}
            </NavLink>
          </nav>
        </div>

        {/* `flex-wrap`: Ohne Anmeldung stehen hier drei Buttons, zu breit für kleine Handys */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Vor der Anmeldung: beide Zustände gleichzeitig sichtbar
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
            <Link href="/login" className="btn-ghost">
              Anmelden
            </Link>
            <Link href="/register" className="btn-primary">
              Registrieren
            </Link>
          </>
          */}

          {/* Vor der Verlinkung mit next/link: normale Links (laden die ganze Seite neu)
          <>
            <a href="/login" className="btn-ghost">
              Anmelden
            </a>
            <a href="/register" className="btn-primary">
              Registrieren
            </a>
          </>
          */}

          {/* Ab Phase 11a. `key`: Beim An- und Abmelden neu beginnen, sonst blieben die
              Vorschläge des vorigen Benutzers erhalten */}
          <SuggestionsButton key={user?.id ?? 'guest'} isAuthenticated={user !== null} />

          {user ? (
            <>
              {/* Vor dem Modal: Button ohne Funktion
              <button type="button" className="btn-primary">
                + Ziel hinzufügen
              </button>
              */}
              {/* Button und Dialog als Client-Komponente; der Header bleibt Server Component */}
              <AddWishlistEntryButton />
              <UserMenu user={user} />
            </>
          ) : (
            <>
              <Link href="/login" className="btn-ghost">
                Anmelden
              </Link>
              <Link href="/register" className="btn-primary">
                Registrieren
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
