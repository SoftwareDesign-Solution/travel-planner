/**
 * passwordStrength – grobe Einschätzung der Passwortstärke für die Anzeige.
 *
 * @remarks
 * Nur ein Hinweis für Benutzer, keine Sicherheitsprüfung: Die Mindestlänge
 * prüft das Registrierungsschema. Stufen: 0 = leer, 1 = schwach, 2 = solide, 3 = stark.
 *
 * @workshop nuxt
 * @exercise nuxt/14.2 Registrierung und Anmeldung implementieren\Konto registrieren
 */

/* Interfaces / Types */
export type PasswordStrength = 0 | 1 | 2 | 3;

/* Constants */

/** Anzeigetexte je Stufe. */
export const PASSWORD_STRENGTH_LABELS = {
  0: '',
  1: 'schwach',
  2: 'solide',
  3: 'stark',
} as const satisfies Record<PasswordStrength, string>;

/* Functions */

/**
 * Schätzt die Stärke eines Passworts.
 *
 * @param password - Eingegebenes Passwort
 * @returns Stufe von 0 (leer) bis 3 (stark)
 */
export function passwordStrength(password: string): PasswordStrength {
  if (!password) return 0;

  let score = 0;
  if (password.length >= 8) score++;
  if (/\d/.test(password) && /[a-zA-Z]/.test(password)) score++;
  if (password.length >= 12 && /[^a-zA-Z0-9]/.test(password)) score++;

  // Jedes nicht leere Passwort ist mindestens „schwach“
  return Math.max(1, score) as PasswordStrength;
}
