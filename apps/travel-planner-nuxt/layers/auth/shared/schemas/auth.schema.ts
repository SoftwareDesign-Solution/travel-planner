/**
 * Auth-Schemas – Eingaben für Login und Registrierung.
 *
 * @remarks
 * Bauen auf dem User-Schema auf, damit Regeln wie E-Mail-Format und
 * Passwort-Mindestlänge nur an einer Stelle stehen. Die Fehlermeldungen
 * erscheinen direkt unter den Formularfeldern.
 *
 * Next.js: Antwort mit `accessToken` und `AuthSession` aus der React-App sind
 * auskommentiert – die gehören zu json-server-auth, dessen Token der Browser
 * speichert. Next.js hält die Sitzung in einem verschlüsselten Cookie, das der
 * Browser nie auslesen kann (`lib/session.ts`, `SessionPayload`).
 *
 * Vor Phase 11b: `shared/schemas/auth.schema.ts`.
 */

/* Imports */
import { z } from 'zod';

// import { publicUserSchema, userSchema } from './user.schema';
import { userSchema } from './user.schema';

/* Schemas */

/** Login-Formular. */
export const loginSchema = z.object({
  /** Wird wie bei der Registrierung getrimmt und kleingeschrieben. */
  email: userSchema.shape.email,
  // Beim Login keine Längenprüfung: Ein falsches Passwort meldet der Server
  password: z.string().min(1, 'Bitte gib dein Passwort ein.'),
  // Nuxt: keine Checkbox „Angemeldet bleiben“ – die Laufzeit der Sitzung regelt
  // nuxt-auth-utils für alle gleich (runtimeConfig.session)
  // /** Sitzung über das Schließen des Browsers hinaus behalten. */
  // remember: z.boolean(),
});

/** Registrierungsformular. */
export const registerSchema = userSchema.omit({ id: true }).extend({
  acceptTerms: z
    .boolean()
    .refine((accepted) => accepted, 'Bitte akzeptiere die Nutzungsbedingungen.'),
});

// Nur React/Vue (json-server-auth); Next.js: Cookie-Sitzung in lib/session.ts; Nuxt: nuxt-auth-utils
// /** Antwort von `/login` und `/register` (json-server-auth). */
// export const authResponseSchema = z.object({
//   /** JWT, gültig 1 Stunde; enthält die Benutzer-ID als `sub`. */
//   accessToken: z.string().min(1),
//   user: publicUserSchema,
// });

/* Types */

/** Geprüfte Login-Daten (nach Trimmen/Kleinschreibung). */
export type LoginValues = z.infer<typeof loginSchema>;
/** Rohwerte des Login-Formulars (für react-hook-form). */
export type LoginFormValues = z.input<typeof loginSchema>;

/** Geprüfte Registrierungsdaten. */
export type RegisterValues = z.infer<typeof registerSchema>;
/** Rohwerte des Registrierungsformulars (für react-hook-form). */
export type RegisterFormValues = z.input<typeof registerSchema>;

// Nur React/Vue (json-server-auth); Next.js: SessionPayload in lib/session-crypto.ts; Nuxt: User in shared/types/auth.d.ts
// /** Antwort von `/login` und `/register`. */
// export type AuthResponse = z.infer<typeof authResponseSchema>;
//
// /**
//  * Sitzung in der App: Token, Benutzer und Ablaufzeitpunkt.
//  *
//  * @remarks
//  * `expiresAt` stammt aus dem `exp` des Tokens (Millisekunden). Die Sitzung wird
//  * im Auth-State gehalten und je nach „Angemeldet bleiben“ im `localStorage`
//  * oder `sessionStorage` gespeichert.
//  */
// export interface AuthSession {
//   accessToken: string;
//   user: AuthResponse['user'];
//   expiresAt: number;
// }
