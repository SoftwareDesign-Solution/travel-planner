/**
 * apiClient – gemeinsame Axios-Instanz für alle Zugriffe auf die Mock-API.
 *
 * @remarks
 * Feature-Services (z. B. `destination.service.ts`) nutzen ausschließlich diese
 * Instanz und pflegen die Basis-URL nicht selbst. Fehler werden zentral in einen
 * {@link ApiError} mit deutscher Meldung umgewandelt. Ein Request-Interceptor
 * sendet das Access-Token der gespeicherten Sitzung als `Authorization`-Header mit.
 */

/* Imports */
import axios, { AxiosError } from 'axios';

import { loadSession } from '@/utils/auth-storage';

/* Constants */

/** Basis-URL der Mock-API (json-server-auth, Target `api`). Überschreibbar über `VITE_API_URL`. */
export const API_BASE_URL: string =
  import.meta.env.VITE_API_URL ?? 'http://localhost:3001';

/** Maximale Wartezeit je Anfrage in Millisekunden. */
const REQUEST_TIMEOUT = 10_000;

/** Deutsche Standardmeldungen je HTTP-Status. */
const STATUS_MESSAGES: Record<number, string> = {
  400: 'Die Anfrage ist ungültig.',
  401: 'Bitte melde dich an.',
  403: 'Dafür fehlt dir die Berechtigung.',
  404: 'Der Eintrag wurde nicht gefunden.',
  500: 'Auf dem Server ist ein Fehler aufgetreten.',
};

/**
 * Deutsche Übersetzungen bekannter Fehlertexte von json-server-auth.
 * Haben Vorrang vor den allgemeinen Meldungen je Status.
 */
const SERVER_MESSAGES: Record<string, string> = {
  'Email and password are required': 'Bitte gib E-Mail-Adresse und Passwort ein.',
  'Email already exists': 'Für diese E-Mail-Adresse gibt es bereits ein Konto.',
  'Cannot find user': 'E-Mail oder Passwort ist falsch.',
  'Incorrect password': 'E-Mail oder Passwort ist falsch.',
  'Password is too short': 'Das Passwort ist zu kurz.',
  'Email format is invalid': 'Bitte gib eine gültige E-Mail-Adresse ein.',
  'jwt expired': 'Deine Sitzung ist abgelaufen. Bitte melde dich erneut an.',
};

/* Interfaces / Types */

/** Einheitliches Fehlerformat aller API-Aufrufe. */
export class ApiError extends Error {
  /** HTTP-Status, fehlt bei Netzwerkfehlern und Zeitüberschreitungen. */
  readonly status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

/* Functions */

/**
 * Wandelt einen beliebigen Fehler in einen {@link ApiError} um.
 *
 * @param error - Fehler aus Axios oder einer anderen Quelle
 * @returns Fehler mit verständlicher deutscher Meldung
 */
export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) {
    return error;
  }

  if (error instanceof AxiosError) {
    if (error.code === AxiosError.ECONNABORTED) {
      return new ApiError('Der Server antwortet nicht. Bitte versuche es später erneut.');
    }

    if (!error.response) {
      return new ApiError('Der Server ist nicht erreichbar. Läuft die Mock-API?');
    }

    const { status, data } = error.response;
    // json-server-auth liefert Fehlertexte als einfachen String im Body
    const serverMessage = typeof data === 'string' && data.trim() ? data : undefined;

    // return new ApiError(
    //   STATUS_MESSAGES[status] ?? serverMessage ?? `Unerwarteter Fehler (Status ${status}).`,
    //   status,
    // );
    const translatedMessage = serverMessage ? SERVER_MESSAGES[serverMessage] : undefined;

    return new ApiError(
      translatedMessage ??
        STATUS_MESSAGES[status] ??
        serverMessage ??
        `Unerwarteter Fehler (Status ${status}).`,
      status,
    );
  }

  return new ApiError('Ein unerwarteter Fehler ist aufgetreten.');
}

/** Gemeinsame Axios-Instanz mit fester Basis-URL und zentraler Fehlerbehandlung. */
export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: REQUEST_TIMEOUT,
});

// Access-Token der gespeicherten Sitzung mitsenden (geschützte Endpunkte wie /wishlist)
apiClient.interceptors.request.use((config) => {
  const session = loadSession();
  if (session) {
    config.headers.Authorization = `Bearer ${session.accessToken}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => Promise.reject(toApiError(error)),
);
