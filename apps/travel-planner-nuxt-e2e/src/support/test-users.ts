/**
 * Testbenutzer in der gemeinsamen Datenbank aufräumen.
 *
 * @remarks
 * Die E2E-Tests nutzen die vorhandene Datenbank der App. Alle Testbenutzer
 * haben E-Mails nach dem Muster `e2e-…@example.com` (`createUserData` in
 * `fixtures.ts`); nur sie werden gelöscht. Ihre Wishlist-Einträge entfernt die
 * Datenbank mit (`ON DELETE CASCADE`).
 */

/* Imports */
import pg from 'pg';

/* Constants */

/** Muster der E-Mails aller Testbenutzer (SQL `LIKE`). */
export const TEST_USER_EMAIL_PATTERN = 'e2e-%@example.com';

/* Functions */

/**
 * Löscht alle Testbenutzer.
 *
 * @param connectionString - Datenbank der App (`NUXT_DATABASE_URL`)
 * @returns Anzahl gelöschter Benutzer
 */
export async function deleteTestUsers(connectionString: string): Promise<number> {
  const client = new pg.Client({ connectionString });
  await client.connect();
  try {
    const { rowCount } = await client.query('DELETE FROM users WHERE email LIKE $1', [
      TEST_USER_EMAIL_PATTERN,
    ]);
    return rowCount ?? 0;
  } finally {
    await client.end();
  }
}
