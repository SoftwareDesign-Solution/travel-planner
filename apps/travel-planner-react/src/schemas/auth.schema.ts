/**
 * Auth-Schemas – Eingaben für Login und Registrierung.
 *
 * @remarks
 * Bauen auf dem User-Schema auf, damit Regeln wie E-Mail-Format und
 * Passwort-Mindestlänge nur an einer Stelle stehen. Die Fehlermeldungen
 * erscheinen direkt unter den Formularfeldern.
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
  /** Sitzung über das Schließen des Browsers hinaus behalten. */
  remember: z.boolean(),
});

/** Registrierungsformular. */
export const registerSchema = userSchema.omit({ id: true }).extend({
  acceptTerms: z
    .boolean()
    .refine((accepted) => accepted, 'Bitte akzeptiere die Nutzungsbedingungen.'),
});

/* Types */

/** Geprüfte Login-Daten (nach Trimmen/Kleinschreibung). */
export type LoginValues = z.infer<typeof loginSchema>;
/** Rohwerte des Login-Formulars (für react-hook-form). */
export type LoginFormValues = z.input<typeof loginSchema>;

/** Geprüfte Registrierungsdaten. */
export type RegisterValues = z.infer<typeof registerSchema>;
/** Rohwerte des Registrierungsformulars (für react-hook-form). */
export type RegisterFormValues = z.input<typeof registerSchema>;
