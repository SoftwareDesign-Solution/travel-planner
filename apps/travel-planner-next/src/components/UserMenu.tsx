/**
 * UserMenu – Avatar mit Aufklappmenü für angemeldete Benutzer (Name, Wishlist, Abmelden).
 *
 * @remarks
 * Disclosure-Muster: Der Avatar-Button steuert über `aria-expanded` eine Liste
 * mit Links. Schließt bei Escape (Fokus zurück auf den Button), bei Klick
 * außerhalb und nach Auswahl eines Eintrags.
 *
 * Next.js: Client-Komponente (Zustand und Ereignisse); den Benutzer bekommt sie
 * als Prop vom Server-Header. „Abmelden“ ist ein kleines Formular mit der
 * Server Action `logout` – funktioniert auch ohne JavaScript (React: Route
 * `/logout` mit `LogoutPage`).
 *
 * @workshop next
 * @exercise next/15.2 Benutzerbezogene Navigation erstellen\Navigation anpassen
 */

'use client';

/* Imports */
import Link from 'next/link';
import { useEffect, useId, useRef, useState } from 'react';

import type { PublicUser } from '@/schemas/user.schema';

import { logout } from '@/actions/auth.actions';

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
  /* Hooks */
  const menuId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  /* State */
  const [isOpen, setIsOpen] = useState(false);

  /* Functions / Event Handlers */
  function close() {
    setIsOpen(false);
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
                href="/wishlist"
                onClick={close}
                className="focus-ring block px-4 py-2 text-ink hover:bg-shell"
              >
                Meine Wishlist
              </Link>
            </li>
            <li>
              {/* Server Action: Cookie löschen und zum Katalog weiterleiten */}
              <form action={logout}>
                <button
                  type="submit"
                  className="focus-ring block w-full cursor-pointer px-4 py-2 text-left text-coral hover:bg-shell"
                >
                  Abmelden
                </button>
              </form>
            </li>
          </ul>
        </div>
      )}
    </div>
  );
}
