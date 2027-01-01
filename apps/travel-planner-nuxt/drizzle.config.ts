/**
 * Konfiguration für drizzle-kit – Migrationen und Drizzle Studio.
 *
 * @remarks
 * Spaltennamen sind in der Datenbank snake_case (`user_id`), im Code camelCase (`userId`),
 * wie in `server/utils/db.ts`.
 */

/* Imports */
import { defineConfig } from 'drizzle-kit';

// .env des App-Ordners laden (Node.js ab 20.12, ohne dotenv); fehlt sie, gelten die Umgebungsvariablen
try {
  process.loadEnvFile('.env');
} catch {
  // keine .env vorhanden
}

/* Konfiguration */

export default defineConfig({
  dialect: 'postgresql',
  schema: './server/db/drizzle/schemas',
  out: './server/db/drizzle/migrations',
  casing: 'snake_case',
  dbCredentials: {
    // Migrationen brauchen bei Neon die direkte Verbindung (ohne "-pooler"), die App die gepoolte.
    // Ohne NUXT_DATABASE_URL_UNPOOLED, z. B. lokal mit Docker, gilt NUXT_DATABASE_URL.
    url: process.env.NUXT_DATABASE_URL_UNPOOLED ?? process.env.NUXT_DATABASE_URL ?? '',
  },
  strict: true,
  verbose: true,
});
