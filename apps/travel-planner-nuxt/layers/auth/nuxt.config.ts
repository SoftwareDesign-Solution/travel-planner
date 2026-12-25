/**
 * Layer `auth` – Anmeldung und Registrierung als eigener Baustein.
 *
 * @remarks
 * Ein Feature-Layer: Er bringt Seiten (`/login`, `/register`), das Layout `auth`,
 * die globale Middleware, die Server-Routen `/api/auth/*`, die Schemas und das Modul
 * `nuxt-auth-utils` mit. Nuxt führt alles mit den Ordnern der App zusammen.
 *
 * Reihenfolge: Die App hat Vorrang vor allen Layern. Unter `layers/` gewinnt der
 * im Alphabet spätere, hier also `ui` vor `auth`. Eine Komponente in `auth` kann eine
 * gleichnamige aus `ui` deshalb nicht ersetzen; mit Zahlen im Ordnernamen (`1.ui`,
 * `2.auth`) ließe sich das umkehren.
 *
 * `#shared` zeigt auch im Layer auf die App. Eigene Schemas importiert der Layer
 * über `#layers/auth/shared/…`.
 *
 * Das erwartet der Layer von außen:
 * - von der App als automatische Importe in `server/utils/`: `db()` und die Tabelle
 *   `users` (`db.ts`) sowie `readValidatedForm` (`validation.ts`)
 * - von der App die Seite `/destinations` (Ziel des Logos und nach der Anmeldung)
 * - vom Layer `ui` die Formularfelder, die Utils für Fehlermeldungen und die App-Config
 */

/* Imports */
import { defineNuxtConfig } from 'nuxt/config';

/* Konfiguration */

export default defineNuxtConfig({
  // nuxt-auth-utils: Sitzung im verschlüsselten Cookie (setUserSession, useUserSession, …)
  modules: ['nuxt-auth-utils'],
});
