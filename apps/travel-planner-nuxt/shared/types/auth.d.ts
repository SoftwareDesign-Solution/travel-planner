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
 * @workshop nuxt
 * @exercise nuxt/14.1 Registrierung und Anmeldung implementieren\Nuxt Auth Utils einrichten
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
