/**
 * Global Setup – prüft vor allen Tests die Datenbank und räumt alte Testbenutzer auf.
 *
 * @remarks
 * Die Tests nutzen die vorhandene Datenbank der App (`DATABASE_URL` aus
 * `apps/travel-planner-next/.env`, geladen in `playwright.config.ts`).
 * Migrationen und Seed laufen dort über `pnpm next:db:migrate` und
 * `pnpm next:db:seed`; hier wird nur geprüft, ob der Katalog da ist. Danach
 * werden Testbenutzer früherer, abgebrochener Läufe gelöscht.
 */

/* Imports */
import pg from 'pg';

import { deleteTestUsers } from './support/test-users';

/* Setup */
export default async function globalSetup() {
  const connectionString = process.env['DATABASE_URL'];
  if (!connectionString) {
    throw new Error('DATABASE_URL fehlt – siehe apps/travel-planner-next/.env.example');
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
