/**
 * Konfiguration für die Prisma-CLI – Pfade und Verbindung (nur zum Vergleich mit Drizzle).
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
    // pnpm prisma:seed
    seed: 'jiti server/db/prisma/seed.ts',
  },
  datasource: {
    // Gleiche Variable wie runtimeConfig.databaseUrl in nuxt.config.ts
    url: process.env.NUXT_DATABASE_URL ?? '',
  },
});
