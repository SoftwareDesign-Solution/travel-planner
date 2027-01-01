/**
 * User-Schema – registrierter Benutzer.
 *
 * @remarks
 * Nach außen geht nur {@link publicUserSchema}, nie das Passwort oder sein Hash.
 */

/* Imports */
import { z } from 'zod';

/* Constants */

/** Mindestlänge für Passwörter. */
export const PASSWORD_MIN_LENGTH = 8;

/* Schemas */

/** Benutzer. */
export const userSchema = z.object({
  id: z.int().positive(),
  firstName: z.string().trim().min(1, 'Bitte gib deinen Vornamen ein.'),
  lastName: z.string().trim().min(1, 'Bitte gib deinen Nachnamen ein.'),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(z.email('Bitte gib eine gültige E-Mail-Adresse ein.')),
  password: z
    .string()
    .min(
      PASSWORD_MIN_LENGTH,
      `Das Passwort muss mindestens ${PASSWORD_MIN_LENGTH} Zeichen lang sein.`,
    ),
});

/** Benutzer ohne Passwort, wie ihn die App nach Login oder Registrierung erhält. */
export const publicUserSchema = userSchema.omit({ password: true });

/* Types */

export type User = z.infer<typeof userSchema>;
export type PublicUser = z.infer<typeof publicUserSchema>;
