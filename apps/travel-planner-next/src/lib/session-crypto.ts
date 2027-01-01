/**
 * Sitzungs-Verschlüsselung – Inhalt der Sitzung als verschlüsselter Cookie-Wert.
 *
 * @remarks
 * AES-256-GCM aus `node:crypto`, ohne zusätzliches Paket. GCM verschlüsselt
 * **und** schützt vor Veränderung: Wer den Cookie-Wert ändert, bekommt beim
 * Entschlüsseln einen Fehler statt einer fremden Sitzung. Der Browser kann den
 * Inhalt weder lesen noch fälschen.
 *
 * Format des Cookie-Werts: `base64url(iv | authTag | ciphertext)` mit einem
 * zufälligen IV je Sitzung.
 *
 * Eigene Datei ohne `server-only`, damit die Funktionen mit Vitest testbar
 * sind; genutzt werden sie nur über `lib/session.ts`.
 *
 * Vergleich: Die Next.js-Doku zeigt dasselbe mit dem Paket `jose` (signiertes
 * JWT); Nuxt nutzt `useSession` aus h3 (ebenfalls verschlüsselt).
 *
 * @workshop next
 * @exercise next/15.1 Benutzerbezogene Navigation erstellen\Session erstellen und prüfen
 */

/* Imports */
import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';
import { z } from 'zod';

/* Constants */

const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 12;
const TAG_LENGTH = 16;

/** Mindestlänge des Schlüssels in `SESSION_SECRET`. */
export const SESSION_SECRET_MIN_LENGTH = 32;

/* Schemas */

/**
 * Inhalt der Sitzung im Cookie.
 *
 * @remarks
 * Bewusst klein: nur die Benutzer-ID und der Ablaufzeitpunkt. Name und E-Mail
 * lädt die App bei Bedarf frisch aus der Datenbank (`getCurrentUser`), damit
 * Änderungen sofort sichtbar sind und das Cookie klein bleibt.
 */
export const sessionPayloadSchema = z.object({
  /** ID des angemeldeten Benutzers. */
  userId: z.int().positive(),
  /** Ablaufzeitpunkt in Millisekunden seit 1970. */
  expiresAt: z.number().int().positive(),
});

/* Types */

export type SessionPayload = z.infer<typeof sessionPayloadSchema>;

/* Functions */

/** Leitet aus dem Geheimnis einen Schlüssel mit genau 32 Byte ab. */
function toKey(secret: string): Buffer {
  if (secret.length < SESSION_SECRET_MIN_LENGTH) {
    throw new Error(
      `SESSION_SECRET muss mindestens ${SESSION_SECRET_MIN_LENGTH} Zeichen lang sein – siehe .env.example`,
    );
  }
  return createHash('sha256').update(secret).digest();
}

/**
 * Verschlüsselt den Inhalt einer Sitzung.
 *
 * @param payload - Inhalt der Sitzung
 * @param secret - Geheimnis aus `SESSION_SECRET`
 * @returns Cookie-Wert
 */
export function encryptSession(payload: SessionPayload, secret: string): string {
  const iv = randomBytes(IV_LENGTH);
  const cipher = createCipheriv(ALGORITHM, toKey(secret), iv);
  const ciphertext = Buffer.concat([
    cipher.update(JSON.stringify(sessionPayloadSchema.parse(payload)), 'utf8'),
    cipher.final(),
  ]);
  return Buffer.concat([iv, cipher.getAuthTag(), ciphertext]).toString('base64url');
}

/**
 * Entschlüsselt einen Cookie-Wert und prüft den Inhalt.
 *
 * @param value - Cookie-Wert
 * @param secret - Geheimnis aus `SESSION_SECRET`
 * @param now - Aktueller Zeitpunkt (für Tests)
 * @returns Inhalt der Sitzung oder `null`, wenn der Wert ungültig, verändert oder abgelaufen ist
 */
export function decryptSession(
  value: string | undefined,
  secret: string,
  now: number = Date.now(),
): SessionPayload | null {
  if (!value) return null;
  try {
    const data = Buffer.from(value, 'base64url');
    const iv = data.subarray(0, IV_LENGTH);
    const tag = data.subarray(IV_LENGTH, IV_LENGTH + TAG_LENGTH);
    const ciphertext = data.subarray(IV_LENGTH + TAG_LENGTH);

    const decipher = createDecipheriv(ALGORITHM, toKey(secret), iv);
    decipher.setAuthTag(tag);
    const json = Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString('utf8');

    const payload = sessionPayloadSchema.parse(JSON.parse(json));
    return payload.expiresAt > now ? payload : null;
  } catch {
    // Verändert, mit anderem Schlüssel erzeugt oder kaputt: wie „nicht angemeldet“
    return null;
  }
}
