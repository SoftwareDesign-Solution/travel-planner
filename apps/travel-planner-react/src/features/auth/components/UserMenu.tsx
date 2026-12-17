/**
 * UserMenu – Avatar mit Aufklappmenü für angemeldete Benutzer (Name, Wishlist, Abmelden).
 *
 * @remarks
 * Disclosure-Muster: Der Avatar-Button steuert über `aria-expanded` eine Liste
 * mit Links. Schließt bei Escape (Fokus zurück auf den Button), bei Klick
 * außerhalb und nach Auswahl eines Eintrags. „Abmelden“ führt zur Route
 * `/logout` (`LogoutPage`), die die Sitzung löscht und zum Katalog weiterleitet.
 */

/* Imports */
import { useEffect, useId, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';

import type { PublicUser } from '@/schemas/user.schema';

// import { useAppDispatch } from '@/app/store';

// import { logoutUser } from '../store/auth.slice';

/* Props */
export interface UserMenuProps {
  /** Angemeldeter Benutzer. */
  user: PublicUser;
}

/* Functions */

/** Initialen aus Vor- und Nachname, z. B. „AL“ für Ada Lovelace. */
function getInitials({ firstName, lastName }: PublicUser): string {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
}

/* Component */
export function UserMenu({ user }: UserMenuProps) {
  /* Hooks (Store, Router, Formulare, Custom Hooks) */
  // const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const menuId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  /* State */
  const [isOpen, setIsOpen] = useState(false);

  /* Functions / Event Handlers */
  function close() {
    setIsOpen(false);
  }

  // async function handleLogout() {
  //   close();
  //   dispatch(logoutUser());
  //   await navigate('/destinations');
  // }

  // Erst die Seite verlassen, dann abmelden – reicht nicht: Auf geschützten Seiten
  // (z. B. /wishlist) leitet `ProtectedRoutes` trotzdem zum Login um.
  // async function handleLogout() {
  //   close();
  //   await navigate('/destinations', { flushSync: true });
  //   dispatch(logoutUser());
  // }

  // Abmelden als eigene Route: `/logout` liegt außerhalb von `ProtectedRoutes`
  // und meldet erst ab, wenn die geschützte Seite verlassen ist
  async function handleLogout() {
    close();
    await navigate('/logout');
  }

  /* Effects */
  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsOpen(false);
        buttonRef.current?.focus();
      }
    }

    function handlePointerDown(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [isOpen]);

  /* Render */
  return (
    <div ref={containerRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-label={`${getInitials(user)} – Konto von ${user.firstName} ${user.lastName}`}
        aria-expanded={isOpen}
        aria-controls={menuId}
        onClick={() => setIsOpen((open) => !open)}
        className="focus-ring grid size-9 cursor-pointer place-items-center rounded-full bg-teal-soft text-xs font-semibold text-teal-ink"
      >
        {getInitials(user)}
      </button>

      {isOpen && (
        <div
          id={menuId}
          className="absolute right-0 top-full z-20 mt-2 w-60 overflow-hidden rounded-xl border border-line bg-white shadow-lg"
        >
          <div className="border-b border-line px-4 py-3">
            <p className="text-sm font-semibold text-ink">
              {user.firstName} {user.lastName}
            </p>
            <p className="truncate text-[12.5px] text-ink-mute">{user.email}</p>
          </div>

          <ul className="py-1 text-sm">
            <li>
              <Link
                to="/wishlist"
                onClick={close}
                className="focus-ring block px-4 py-2 text-ink hover:bg-shell"
              >
                Meine Wishlist
              </Link>
            </li>
            <li>
              <button
                type="button"
                onClick={handleLogout}
                className="focus-ring block w-full cursor-pointer px-4 py-2 text-left text-coral hover:bg-shell"
              >
                Abmelden
              </button>
            </li>
          </ul>
        </div>
      )}
    </div>
  );
}
