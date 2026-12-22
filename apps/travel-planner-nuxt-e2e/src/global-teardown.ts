/**
 * Global Teardown – entfernt nach allen Tests die Testbenutzer dieses Laufs.
 *
 * @remarks
 * Nur Benutzer mit E-Mails nach dem Muster `e2e-…@example.com`; ihre
 * Wishlist-Einträge löscht die Datenbank mit. Alle anderen Daten der
 * gemeinsamen Datenbank bleiben unberührt.
 */

/* Imports */
import { deleteTestUsers } from './support/test-users';

/* Teardown */
export default async function globalTeardown() {
  const connectionString = process.env['NUXT_DATABASE_URL'];
  if (connectionString) await deleteTestUsers(connectionString);
}
