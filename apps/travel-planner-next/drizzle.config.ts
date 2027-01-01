/**
 * Konfiguration für drizzle-kit – Migrationen erzeugen und ausführen, Drizzle Studio.
 *
 * @remarks
 * Aufruf über die Scripts der Root-`package.json` (laufen im App-Ordner):
 *
 * ```bash
 * pnpm next:db:generate --name <name>   # Migration aus den Schemas erzeugen
 * pnpm next:db:migrate                 # Migrationen ausführen
 * pnpm next:db:studio                  # Daten im Browser ansehen (Drizzle Studio)
 * ```
 *
 * Migrationen laufen über `DIRECT_URL` (bei Neon die Verbindung ohne Pooler),
 * sonst über `DATABASE_URL`. Spaltennamen in der Datenbank sind snake_case
 * (`user_id`), im Code camelCase (`userId`) – gleiche Einstellung wie im Client.
 *
 * @workshop next
 * @exercise next/06.2 PostgreSQL mit dem Travel Planner verbinden\Drizzle konfigurieren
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
  schema: './src/db/drizzle/schemas',
  out: './src/db/drizzle/migrations',
  casing: 'snake_case',
  dbCredentials: {
    url: process.env.DIRECT_URL ?? process.env.DATABASE_URL ?? '',
  },
  strict: true,
  verbose: true,
});
