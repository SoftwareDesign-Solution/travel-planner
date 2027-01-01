/**
 * Tests zu `nitro-stubs.ts`.
 *
 * @workshop nuxt
 * @exercise nuxt/25.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

/**
 * Nitro-Stubs – Server-Routen ohne laufenden Nuxt-Server testen.
 *
 * @remarks
 * Server-Routen nutzen automatisch importierte Funktionen von nuxt-auth-utils
 * (`requireUserSession`, `hashPassword`, …) und aus `server/utils`. In einem
 * normalen Vitest-Lauf gibt es sie nicht. Diese Datei legt sie als globale
 * Funktionen an, bevor eine Route geladen wird:
 *
 * ```ts
 * import { auth, fakeEvent } from '../../test/nitro-stubs'; // zuerst!
 * import handler from './login.post';
 * ```
 *
 * `defineHandler` und die Helfer (`createError`, `readBody`, …) importieren die
 * Routen ausdrücklich aus `nuxt/server`. Im Projekt `unit` zeigt dieser Import
 * per Alias auf `nuxt-server.stub.ts`. Ein Event ist ein schlichtes Objekt mit
 * `body` und `params`. Die Sitzung steuern die Tests über {@link auth}; Services
 * ersetzen sie mit `vi.mock`.
 *
 * `readValidatedForm` aus `server/utils/validation.ts` bleibt echt – die
 * Prüfung mit den Zod-Schemas wird also mitgetestet.
 */

/* Imports */
import { createError } from 'nuxt/server';
import { beforeEach, vi } from 'vitest';

import { readValidatedForm } from '../utils/validation';

/* Interfaces / Types */

/** Nachgebautes Event einer Server-Route. */
export interface FakeEvent {
  body?: unknown;
  params?: Record<string, string>;
  /** Suchparameter der Adresse, für `getValidatedQuery`. */
  query?: Record<string, string | string[]>;
  /** Statuscode aus `setResponseStatus`. */
  status?: number;
  /** Header aus `event.res.headers.set`. */
  headers?: Record<string, string>;
  /** Anfrage; das Signal bricht ab, wenn der Test {@link FakeEvent.disconnect} aufruft. */
  req?: { signal: AbortSignal };
  /** Antwort; gesetzte Header landen in {@link FakeEvent.headers}. */
  res?: { headers: { set: (name: string, value: string) => void } };
  /** Simuliert, dass der Browser die Verbindung schließt. */
  disconnect?: () => void;
}

/** Fehler aus `createError`, wie `nuxt/server` ihn wirft. */
export interface RouteError extends Error {
  status: number;
  data?: { fieldErrors?: Record<string, string> };
}

/* Constants */

/** Angemeldeter Benutzer der Tests. */
export const TEST_USER = { id: 7, firstName: 'Ada', lastName: 'Lovelace', email: 'ada@example.com' };

/** Sitzung und Passwörter (nuxt-auth-utils), je Test einstellbar. */
export const auth = {
  /** Ohne Sitzung wirft `requireUserSession` wie das Modul einen `401`. */
  requireUserSession: vi.fn(async () => ({ user: TEST_USER })),
  /** Ohne Sitzung ein leeres Objekt, ohne Fehler. */
  getUserSession: vi.fn(async (): Promise<{ user?: typeof TEST_USER }> => ({ user: TEST_USER })),
  setUserSession: vi.fn(async () => undefined),
  clearUserSession: vi.fn(async () => undefined),
  hashPassword: vi.fn(async (password: string) => `hash:${password}`),
  verifyPassword: vi.fn(async (hash: string, password: string) => hash === `hash:${password}`),
};

/* Functions */

/** Baut ein Event mit Body und Pfad-Parametern. */
export function fakeEvent(event: FakeEvent = {}): FakeEvent {
  const controller = new AbortController();
  const fake: FakeEvent = {
    req: { signal: controller.signal },
    disconnect: () => controller.abort(),
    ...event,
  };
  fake.res = {
    headers: {
      set: (name, value) => {
        fake.headers = { ...fake.headers, [name]: value };
      },
    },
  };
  return fake;
}

/** Sitzung abmelden: `requireUserSession` wirft danach `401`. */
export function signOut() {
  auth.getUserSession.mockResolvedValue({});
  auth.requireUserSession.mockRejectedValue(createError({ status: 401, message: 'Unauthorized' }));
}

/* Hooks */

// Jeder Test startet angemeldet und ohne Aufrufe aus dem vorherigen Test
beforeEach(() => {
  vi.clearAllMocks();
  auth.requireUserSession.mockResolvedValue({ user: TEST_USER });
  auth.getUserSession.mockResolvedValue({ user: TEST_USER });
});

/* Globals */
Object.assign(globalThis, {
  readValidatedForm,
  ...auth,
});
