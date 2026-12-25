/**
 * Nitro-Stubs – Server-Routen ohne laufenden Nuxt-Server testen.
 *
 * @remarks
 * Server-Routen nutzen automatisch importierte Funktionen von Nitro, h3 und
 * nuxt-auth-utils (`createError`, `requireUserSession`, `hashPassword`, …). In
 * einem normalen Vitest-Lauf gibt es sie nicht. Diese Datei legt sie als globale
 * Funktionen an, bevor eine Route geladen wird:
 *
 * ```ts
 * import { auth, fakeEvent } from '../../test/nitro-stubs'; // zuerst!
 * import handler from './login.post';
 * ```
 *
 * `defineHandler` importieren die Routen ausdrücklich aus `nuxt/server`; außerhalb
 * von Nitro gibt es den Handler einfach zurück. Ein Event ist ein schlichtes
 * Objekt mit `body` und `params`. Die Sitzung steuern die Tests
 * über {@link auth}; Services ersetzen sie mit `vi.mock`.
 *
 * `readValidatedForm` aus `server/utils/validation.ts` bleibt echt – die
 * Prüfung mit den Zod-Schemas wird also mitgetestet.
 */

/* Imports */
import { EventEmitter } from 'node:events';
import { beforeEach, vi } from 'vitest';

import { readValidatedForm } from '../utils/validation';

/* Interfaces / Types */

/** Nachgebautes Event einer Server-Route. */
export interface FakeEvent {
  body?: unknown;
  params?: Record<string, string>;
  /** Statuscode aus `setResponseStatus`. */
  status?: number;
  /** Header aus `setResponseHeaders`. */
  headers?: Record<string, string>;
  /** Antwort von Node.js; `close` meldet, dass die Verbindung geschlossen ist. */
  node?: { res: EventEmitter };
}

/** Fehler aus `createError`, wie h3 ihn wirft. */
export interface RouteError extends Error {
  statusCode: number;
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
  return { node: { res: new EventEmitter() }, ...event };
}

/** Wie `createError` aus h3: ein Fehler mit `statusCode` und `message`. */
function createError(input: Omit<RouteError, 'name'>): RouteError {
  return Object.assign(new Error(input.message), input);
}

/** Sitzung abmelden: `requireUserSession` wirft danach `401`. */
export function signOut() {
  auth.getUserSession.mockResolvedValue({});
  auth.requireUserSession.mockRejectedValue(
    createError({ statusCode: 401, message: 'Unauthorized' }),
  );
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
  createError,
  readBody: async (event: FakeEvent) => event.body,
  readValidatedBody: async (event: FakeEvent, validate: (body: unknown) => unknown) =>
    validate(event.body),
  getRouterParam: (event: FakeEvent, name: string) => event.params?.[name],
  setResponseStatus: (event: FakeEvent, status: number) => {
    event.status = status;
  },
  setResponseHeaders: (event: FakeEvent, headers: Record<string, string>) => {
    event.headers = headers;
  },
  readValidatedForm,
  ...auth,
});
