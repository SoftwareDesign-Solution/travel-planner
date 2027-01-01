/** Global Setup – prüft vor allen Tests die Datenbank und räumt alte Testbenutzer auf. */

/* Imports */
import pg from 'pg';

import { deleteTestUsers } from './support/test-users';

/* Setup */
export default async function globalSetup() {
  const connectionString = process.env['DATABASE_URL'];
  if (!connectionString) {
    throw new Error('DATABASE_URL fehlt – siehe .env.example');
  }

  const client = new pg.Client({ connectionString });
  try {
    await client.connect();
    const { rows } = await client.query<{ count: string }>(
      'SELECT count(*) AS count FROM destinations',
    );
    if (Number(rows[0]?.count) === 0) {
      throw new Error('Keine Reiseziele in der Datenbank – zuerst pnpm db:seed ausführen.');
    }
  } finally {
    await client.end();
  }

  await deleteTestUsers(connectionString);
}
