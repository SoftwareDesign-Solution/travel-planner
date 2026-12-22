/**
 * Konfiguration für die Prisma-CLI – Pfade und Verbindung.
 *
 * @remarks
 * Alles zu Prisma liegt in `server/db/prisma/` (Kopie aus travel-planner-next).
 * Prisma 7 liest die Verbindung nicht mehr aus `schema.prisma`, sondern von
 * hier. Im Referenzprojekt migriert travel-planner-next die gemeinsame
 * Datenbank mit Drizzle; im Nuxt-Workshop (eigene Datenbank je Termin) führt
 * die Nuxt-App Migration und Seed selbst aus, wenn die Teilnehmer Prisma wählen.
 */

/* Imports */
import { defineConfig } from 'prisma/config';

// .env des App-Ordners laden (Node.js ab 20.12, ohne dotenv); fehlt sie, gelten die Umgebungsvariablen
try {
  process.loadEnvFile('.env');
} catch {
  // keine .env vorhanden
}

/* Konfiguration */

export default defineConfig({
  schema: 'server/db/prisma/schema.prisma',
  migrations: {
    path: 'server/db/prisma/migrations',
    // pnpm nuxt:prisma:seed
    seed: 'jiti server/db/prisma/seed.ts',
  },
  datasource: {
    // Gleiche Variable wie runtimeConfig.databaseUrl in nuxt.config.ts
    url: process.env.NUXT_DATABASE_URL ?? '',
  },
});
