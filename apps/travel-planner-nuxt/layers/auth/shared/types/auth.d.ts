/**
 * Typen für nuxt-auth-utils – was in der Sitzung über den Benutzer steht.
 *
 * @remarks
 * nuxt-auth-utils kennt die Felder des Benutzers nicht. Über Module
 * Augmentation von `#auth-utils` sind `session.user` auf dem Server
 * (`requireUserSession`) und `user` im Browser (`useUserSession`) getypt.
 * Gespeichert wird der öffentliche Benutzer ohne Passwort-Hash – das Cookie
 * ist verschlüsselt, landet aber im Browser.
 *
 * Next.js zum Vergleich: Das Cookie enthält nur die `userId`, der Benutzer wird
 * bei jeder Anfrage aus der Datenbank gelesen (`getCurrentUser`).
 *
 * Vor Phase 11b: `shared/types/auth.d.ts`.
 */

declare module '#auth-utils' {
  /** Angemeldeter Benutzer, wie `PublicUser` aus `shared/schemas/user.schema.ts`. */
  interface User {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
  }
}

export {};
