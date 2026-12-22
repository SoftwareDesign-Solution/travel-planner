/**
 * Konfiguration für drizzle-kit – Drizzle Studio und (nur im Workshop) Migrationen.
 *
 * @remarks
 * Aufruf über die Scripts der Root-`package.json` (laufen im App-Ordner):
 *
 * ```bash
 * pnpm nuxt:db:migrate  # nur im Nuxt-Workshop: kopierte Migrationen ausführen
 * pnpm nuxt:db:studio   # Daten im Browser ansehen (Drizzle Studio)
 * ```
 *
 * Im Referenzprojekt nutzen travel-planner-next und travel-planner-nuxt
 * dieselbe Datenbank; die Migrationen erzeugt und führt travel-planner-next
 * aus. `server/db/drizzle/migrations/` ist eine Kopie davon: Im Nuxt-Workshop
 * (eigene Datenbank je Termin) führt die Nuxt-App sie selbst aus. Neue
 * Migrationen entstehen nur in travel-planner-next und werden hierher kopiert.
 *
 * Spaltennamen in der Datenbank sind snake_case (`user_id`), im Code camelCase
 * (`userId`) – gleiche Einstellung wie in `server/utils/db.ts`.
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
    // Gleiche Variable wie runtimeConfig.databaseUrl in nuxt.config.ts
    url: process.env.NUXT_DATABASE_URL ?? '',
  },
  strict: true,
  verbose: true,
});
