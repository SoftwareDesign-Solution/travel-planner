/**
 * Tests für das Speichern der Sitzung.
 *
 * @vitest-environment jsdom
 */

/* Imports */
import type { AuthSession } from '@/schemas/auth.schema';

import { clearSession, loadSession, saveSession } from './auth-storage';

/* Constants */
const session: AuthSession = {
  accessToken: 'token',
  user: { id: 1, firstName: 'Ada', lastName: 'Lovelace', email: 'ada@example.com' },
  expiresAt: Date.now() + 60_000,
};

describe('auth-storage', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it('speichert mit „Angemeldet bleiben“ im localStorage', () => {
    saveSession(session, true);
    expect(localStorage.length).toBe(1);
    expect(sessionStorage.length).toBe(0);
    expect(loadSession()).toEqual(session);
  });

  it('speichert ohne „Angemeldet bleiben“ im sessionStorage', () => {
    saveSession(session, false);
    expect(sessionStorage.length).toBe(1);
    expect(loadSession()).toEqual(session);
  });

  it('verwirft abgelaufene Sitzungen', () => {
    saveSession({ ...session, expiresAt: Date.now() - 1 }, true);
    expect(loadSession()).toBeNull();
    expect(localStorage.length).toBe(0);
  });

  it('entfernt die Sitzung beim Abmelden', () => {
    saveSession(session, true);
    clearSession();
    expect(loadSession()).toBeNull();
  });
});
