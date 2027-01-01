/**
 * Konfiguration für die Prisma-CLI – Pfade, Migrationen und Verbindung.
 *
 * @remarks
 * Alles zu Prisma liegt in `src/db/prisma/`. Prisma 7 liest die Verbindung
 * nicht mehr aus `schema.prisma`, sondern von hier. Migrationen laufen über
 * `DIRECT_URL` (bei Neon die Verbindung ohne Pooler), sonst `DATABASE_URL`.
 *
 * Im Referenzprojekt migriert Drizzle die Datenbank. Die Prisma-Migration
 * entsteht deshalb als SQL aus dem Schema (`prisma migrate diff`) und wird nur
 * auf einer frischen Datenbank ausgeführt, z. B. im Workshop, wenn die
 * Teilnehmer Prisma wählen.
 *
 * @workshop next
 * @exercise next/06.2 PostgreSQL mit dem Travel Planner verbinden\Drizzle konfigurieren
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
  schema: 'src/db/prisma/schema.prisma',
  migrations: {
    path: 'src/db/prisma/migrations',
    // pnpm next:prisma:seed bzw. automatisch nach prisma migrate reset
    seed: 'jiti src/db/prisma/seed.ts',
  },
  datasource: {
    url: process.env.DIRECT_URL ?? process.env.DATABASE_URL ?? '',
  },
});
