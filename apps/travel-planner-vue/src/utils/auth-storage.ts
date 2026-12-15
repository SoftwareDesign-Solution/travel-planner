/**
 * Auth-Storage – speichert die Sitzung im Browser, damit sie einen Reload übersteht.
 *
 * @remarks
 * „Angemeldet bleiben“ → `localStorage` (auch nach Schließen des Browsers),
 * sonst `sessionStorage` (nur bis der Tab geschlossen wird). Abgelaufene oder
 * kaputte Einträge werden beim Laden verworfen. Zugriffe sind in `try/catch`,
 * weil der Speicher z. B. im privaten Modus fehlen kann.
 */

/* Imports */
import type { AuthSession } from '@/schemas/auth.schema';

import { isExpired } from './jwt';

/* Constants */
const STORAGE_KEY = 'travel-planner.session';

/* Functions */

/** Liest einen Eintrag und prüft die Grundstruktur. */
function read(storage: Storage): AuthSession | null {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const session = JSON.parse(raw) as Partial<AuthSession>;
    if (
      typeof session.accessToken !== 'string' ||
      typeof session.expiresAt !== 'number' ||
      !session.user
    ) {
      return null;
    }
    return session as AuthSession;
  } catch {
    return null;
  }
}

/**
 * Lädt eine gespeicherte, noch gültige Sitzung.
 *
 * @returns Sitzung oder `null`, wenn keine gültige vorhanden ist
 */
export function loadSession(): AuthSession | null {
  const session = read(localStorage) ?? read(sessionStorage);

  if (session && isExpired(session.expiresAt)) {
    clearSession();
    return null;
  }

  return session;
}

/**
 * Speichert die Sitzung.
 *
 * @param session - Aktuelle Sitzung
 * @param remember - `true` = `localStorage`, sonst `sessionStorage`
 */
export function saveSession(session: AuthSession, remember: boolean): void {
  clearSession();
  try {
    (remember ? localStorage : sessionStorage).setItem(STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Ohne Speicher bleibt die Sitzung nur bis zum nächsten Reload erhalten
  }
}

/** Entfernt die Sitzung aus beiden Speichern (Abmelden). */
export function clearSession(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Nichts zu tun
  }
}
