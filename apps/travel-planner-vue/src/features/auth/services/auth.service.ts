/**
 * Auth-Service – Registrierung und Login über json-server-auth.
 *
 * @remarks
 * Beide Endpunkte liefern `{ accessToken, user }`. Die Antwort wird mit
 * `authResponseSchema` geprüft und zu einer {@link AuthSession} mit
 * Ablaufzeitpunkt erweitert. Formularfelder, die der Server nicht kennt
 * (`acceptTerms`, `remember`), werden nicht mitgeschickt.
 */

/* Imports */
import {
  authResponseSchema,
  type AuthSession,
  type LoginValues,
  type RegisterValues,
} from '@/schemas/auth.schema';
import { apiClient } from '@/services/api-client';
import { API_ENDPOINTS } from '@/services/endpoints';
import { getTokenExpiry } from '@/utils/jwt';

/* Constants */

/** Fallback, falls das Token kein `exp` enthält: json-server-auth vergibt 1 Stunde. */
const DEFAULT_SESSION_DURATION = 60 * 60 * 1000;

/* Functions */

/** Wandelt die geprüfte Server-Antwort in eine Sitzung um. */
function toSession(data: unknown): AuthSession {
  const { accessToken, user } = authResponseSchema.parse(data);
  const expiresAt = getTokenExpiry(accessToken) ?? Date.now() + DEFAULT_SESSION_DURATION;
  return { accessToken, user, expiresAt };
}

/**
 * Meldet einen Benutzer an.
 *
 * @param values - Geprüfte Login-Daten
 * @returns Neue Sitzung; bei falschen Daten wirft der `apiClient` einen `ApiError`
 */
export async function login({ email, password }: LoginValues): Promise<AuthSession> {
  const { data } = await apiClient.post<unknown>(API_ENDPOINTS.auth.login, { email, password });
  return toSession(data);
}

/**
 * Registriert einen neuen Benutzer und meldet ihn direkt an.
 *
 * @param values - Geprüfte Registrierungsdaten
 * @returns Neue Sitzung; bei bereits vergebener E-Mail wirft der `apiClient` einen `ApiError`
 */
export async function register({
  firstName,
  lastName,
  email,
  password,
}: RegisterValues): Promise<AuthSession> {
  const { data } = await apiClient.post<unknown>(API_ENDPOINTS.auth.register, {
    firstName,
    lastName,
    email,
    password,
  });
  return toSession(data);
}
