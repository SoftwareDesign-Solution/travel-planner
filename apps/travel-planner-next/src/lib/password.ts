/**
 * Passwort-Hashing – Passwörter sicher speichern und prüfen, ohne zusätzliches Paket.
 *
 * @remarks
 * `scrypt` aus `node:crypto`: absichtlich langsam und speicherhungrig, damit
 * Angreifer gestohlene Hashes nicht massenhaft durchprobieren können. Jedes
 * Passwort bekommt ein zufälliges Salt, gleiche Passwörter ergeben also
 * verschiedene Hashes.
 *
 * Gespeichert wird alles, was zum Prüfen nötig ist, in einem Text:
 * `scrypt$N$r$p$<salt>$<hash>` (Base64url). So lassen sich die Parameter später
 * erhöhen, ohne alte Hashes ungültig zu machen.
 *
 * Verglichen wird mit `timingSafeEqual`: Die Dauer verrät nicht, wie viele
 * Zeichen übereinstimmen.
 *
 * Vergleich: bcrypt oder argon2 als Paket machen dasselbe; React und Vue
 * überlassen das Hashing json-server-auth.
 *
 * @workshop next
 * @exercise next/13.2 Authentifizierung konfigurieren\Passwörter sicher speichern
 */

/* Imports */
import { randomBytes, scrypt, type ScryptOptions, timingSafeEqual } from 'node:crypto';

/* Constants */

/** Kostenparameter (OWASP-Empfehlung für scrypt: N = 2^17, r = 8, p = 1). */
const PARAMS = { N: 2 ** 17, r: 8, p: 1 } as const;
const KEY_LENGTH = 64;
const SALT_LENGTH = 16;
/** Speicherobergrenze für scrypt; N = 2^17 mit r = 8 braucht 128 MB. */
const MAX_MEMORY = 256 * 1024 * 1024;

/* Functions */

/** `scrypt` als Promise. */
function deriveKey(password: string, salt: Buffer, options: ScryptOptions): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password.normalize('NFC'), salt, KEY_LENGTH, options, (error, key) =>
      error ? reject(error) : resolve(key),
    );
  });
}

/**
 * Erzeugt den Hash eines Passworts.
 *
 * @param password - Passwort im Klartext
 * @returns Text zum Speichern in `users.password_hash`
 */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(SALT_LENGTH);
  const key = await deriveKey(password, salt, { ...PARAMS, maxmem: MAX_MEMORY });
  return [
    'scrypt',
    PARAMS.N,
    PARAMS.r,
    PARAMS.p,
    salt.toString('base64url'),
    key.toString('base64url'),
  ].join('$');
}

/**
 * Prüft ein Passwort gegen einen gespeicherten Hash.
 *
 * @param password - Eingegebenes Passwort
 * @param stored - Gespeicherter Hash aus {@link hashPassword}
 * @returns `true`, wenn das Passwort passt; bei unbekanntem Format `false`
 */
export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [algorithm, n, r, p, salt, hash] = stored.split('$');
  if (algorithm !== 'scrypt' || !salt || !hash) return false;

  const expected = Buffer.from(hash, 'base64url');
  const key = await deriveKey(password, Buffer.from(salt, 'base64url'), {
    N: Number(n),
    r: Number(r),
    p: Number(p),
    maxmem: MAX_MEMORY,
  });
  return key.length === expected.length && timingSafeEqual(key, expected);
}
