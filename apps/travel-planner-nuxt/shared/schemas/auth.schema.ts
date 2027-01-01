/**
 * Auth-Schemas – Eingaben für Login und Registrierung.
 *
 * @remarks
 * Bauen auf dem User-Schema auf. So stehen Regeln wie E-Mail-Format und
 * Passwort-Mindestlänge nur an einer Stelle.
 *
 * @workshop nuxt
 * @exercise nuxt/14.1 Registrierung und Anmeldung implementieren\Nuxt Auth Utils einrichten
 */

/* Imports */
import { z } from 'zod';

import { userSchema } from './user.schema';

/* Schemas */

/** Login-Formular. */
export const loginSchema = z.object({
  /** Wird wie bei der Registrierung getrimmt und kleingeschrieben. */
  email: userSchema.shape.email,
  // Beim Login keine Längenprüfung: Ein falsches Passwort meldet der Server
  password: z.string().min(1, 'Bitte gib dein Passwort ein.'),
});

/** Registrierungsformular. */
export const registerSchema = userSchema.omit({ id: true }).extend({
  acceptTerms: z
    .boolean()
    .refine((accepted) => accepted, 'Bitte akzeptiere die Nutzungsbedingungen.'),
});

/* Types */

/** Geprüfte Login-Daten (nach Trimmen und Kleinschreibung). */
export type LoginValues = z.infer<typeof loginSchema>;

/** Geprüfte Registrierungsdaten. */
export type RegisterValues = z.infer<typeof registerSchema>;
