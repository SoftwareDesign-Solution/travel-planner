/** Global Teardown – entfernt nach allen Tests die Testbenutzer dieses Laufs. */

/* Imports */
import { deleteTestUsers } from './support/test-users';

/* Teardown */
export default async function globalTeardown() {
  const connectionString = process.env['DATABASE_URL'];
  if (connectionString) await deleteTestUsers(connectionString);
}
