/**
 * Global Setup – prüft vor allen Tests die Datenbank und räumt alte Testbenutzer auf.
 *
 * @remarks
 * Die Tests nutzen die vorhandene Datenbank der App (siehe
 * `playwright.config.ts`). Migrationen und Seed führt dort travel-planner-next
 * aus (`pnpm next:db:migrate`, `pnpm next:db:seed`); hier wird nur geprüft,
 * ob der Katalog da ist – sonst brechen die Tests mit einem klaren Hinweis ab.
 * Danach werden Testbenutzer früherer, abgebrochener Läufe gelöscht.
 *
 * Läuft einmal vor dem Bauen der App durch `@nuxt/test-utils`.
 */

/* Imports */
import pg from 'pg';

import { deleteTestUsers } from './support/test-users';

/* Setup */
export default async function globalSetup() {
  const connectionString = process.env['NUXT_DATABASE_URL'];
  if (!connectionString) {
    throw new Error('NUXT_DATABASE_URL fehlt – siehe apps/travel-planner-nuxt/.env.example');
  }

  const client = new pg.Client({ connectionString });
  try {
    await client.connect();
    const { rows } = await client.query<{ count: string }>(
      'SELECT count(*) AS count FROM destinations',
    );
    if (Number(rows[0]?.count) === 0) {
      throw new Error('Keine Reiseziele in der Datenbank – zuerst pnpm next:db:seed ausführen.');
    }
  } finally {
    await client.end();
  }

  await deleteTestUsers(connectionString);
}
