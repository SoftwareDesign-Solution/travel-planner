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

/** @exercise-begin next/15.2 Benutzerbezogene Navigation erstellen\Navigation anpassen */
/** @solution-start */
import { getCurrentUser } from '@/lib/session';

/** @solution-end */
/** @exercise-end */
/** @exercise-begin next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen */
/** @solution-start */
import { SuggestionsButton } from './suggestions/SuggestionsButton';
/** @solution-end */
/** @exercise-end */
import { NavLink } from './ui/NavLink';
/** @exercise-begin next/15.2 Benutzerbezogene Navigation erstellen\Navigation anpassen */
/** @solution-start */
import { UserMenu } from './UserMenu';
/** @solution-end */
/** @exercise-end */
/** @exercise-begin next/11.1 Formular für eigene Ziele mit Validierung erstellen\Eigenes Ziel anlegen */
/** @solution-start */
import { AddWishlistEntryButton } from './wishlist/AddWishlistEntryButton';
/** @solution-end */
/** @exercise-end */

/* Component */
/** @exercise-begin next/15.2 Benutzerbezogene Navigation erstellen\Navigation anpassen */
/** @solution-start */
export async function AppHeader() {
  const user = await getCurrentUser();
  /** @solution-end */
  /** @exercise-starter
export function AppHeader() {
*/
  /** @exercise-end */

  /* Render */
  return (
    <header className="border-b border-line bg-white">
      <div className="page-container flex flex-wrap items-center justify-between gap-x-6 gap-y-4 py-5">
        <div className="flex flex-wrap items-baseline gap-x-6 gap-y-3">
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
            {/* @exercise-begin next/10.3 CRUD-Funktionen für die Wishlist implementieren\Wishlist-Seite und Merken-Button */}
            {/* @solution-start */}
            <NavLink href="/wishlist">
              Meine Wishlist
              {/* @exercise-begin next/15.2 Benutzerbezogene Navigation erstellen\Navigation anpassen */}
              {/* @solution-start */}
              {/* Hinweis nur ohne Anmeldung */}
              {!user && (
                <span className="ml-1.5 rounded bg-shell px-1.5 py-0.5 font-mono text-[10px] text-ink-mute">
                  Login nötig
                </span>
              )}
              {/* @solution-end */}
              {/* @exercise-end */}
            </NavLink>
            {/* @solution-end */}
            {/* @exercise-starter
            <button
              type="button"
              className="focus-ring cursor-pointer rounded border-b-2 border-transparent pb-1 hover:text-ink"
            >
              Meine Wishlist
            </button>
            */}
            {/* @exercise-end */}
            {/* @exercise-begin next/17.2 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Reisen planen und anzeigen */}
            {/* @solution-start */}
            <NavLink href="/trips">
              Meine Reisen
              {/* @exercise-begin next/15.2 Benutzerbezogene Navigation erstellen\Navigation anpassen */}
              {/* @solution-start */}
              {/* Hinweis nur ohne Anmeldung */}
              {!user && (
                <span className="ml-1.5 rounded bg-shell px-1.5 py-0.5 font-mono text-[10px] text-ink-mute">
                  Login nötig
                </span>
              )}
              {/* @solution-end */}
              {/* @exercise-end */}
            </NavLink>
            {/* @solution-end */}
            {/* @exercise-starter
            <button
              type="button"
              className="focus-ring cursor-pointer rounded border-b-2 border-transparent pb-1 hover:text-ink"
            >
              Meine Reisen
            </button>
            */}
            {/* @exercise-end */}
          </nav>
        </div>

        {/* `flex-wrap`: Ohne Anmeldung stehen hier mehrere Buttons, zu breit für kleine Handys */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* @exercise-begin next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen */}
          {/* @solution-start */}
          {/* `key`: Beim An- und Abmelden neu beginnen, sonst blieben die Vorschläge des vorigen Benutzers erhalten */}
          <SuggestionsButton key={user?.id ?? 'guest'} isAuthenticated={user !== null} />
          {/* @solution-end */}
          {/* @exercise-starter
          <button type="button" className="btn-ghost cursor-pointer">
            <span aria-hidden="true">✦ </span>KI-Vorschläge
          </button>
          */}
          {/* @exercise-end */}
          {/* @exercise-begin next/11.1 Formular für eigene Ziele mit Validierung erstellen\Eigenes Ziel anlegen */}
          {/* @solution-start */}
          {/* @exercise-begin next/14.1 Login und Registrierung implementieren\Registrierung */}
          {/* @solution-start */}
          {/* @exercise-begin next/15.2 Benutzerbezogene Navigation erstellen\Navigation anpassen */}
          {/* @solution-start */}
          {user ? (
            <>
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
          {/* @solution-end */}
          {/* @exercise-starter
          <AddWishlistEntryButton />
          <Link href="/login" className="btn-ghost">
            Anmelden
          </Link>
          <Link href="/register" className="btn-primary">
            Registrieren
          </Link>
          */}
          {/* @exercise-end */}
          {/* @solution-end */}
          {/* @exercise-starter
          <AddWishlistEntryButton />
          <button type="button" className="btn-ghost cursor-pointer">
            Anmelden
          </button>
          <button type="button" className="btn-primary cursor-pointer">
            Registrieren
          </button>
          */}
          {/* @exercise-end */}
          {/* @solution-end */}
          {/* @exercise-starter
          <button type="button" className="btn-primary cursor-pointer">
            + Ziel hinzufügen
          </button>
          <button type="button" className="btn-ghost cursor-pointer">
            Anmelden
          </button>
          <button type="button" className="btn-primary cursor-pointer">
            Registrieren
          </button>
          */}
          {/* @exercise-end */}
        </div>
      </div>
    </header>
  );
}
