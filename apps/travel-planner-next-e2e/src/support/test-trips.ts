/**
 * Reisen direkt in der Datenbank anlegen (Vorbedingung für E2E-Tests).
 *
 * @remarks
 * Über die Oberfläche lässt sich keine Reise mit Startdatum in der
 * Vergangenheit anlegen – genau die braucht aber der Test „laufende Reise
 * bearbeiten“. Next.js hat keine API-Route dafür, deshalb schreibt dieser
 * Helfer wie `test-users.ts` direkt in die Datenbank der App.
 */

/* Imports */
import pg from 'pg';

/* Functions */

/**
 * Adresse der Datenbank der App aus `DATABASE_URL`.
 *
 * @returns Verbindungs-URL
 * @throws {Error} Wenn die Variable fehlt (die Playwright-Config lädt sie aus der `.env` der App)
 */
export function databaseUrl(): string {
  const url = process.env['DATABASE_URL'];
  if (!url) throw new Error('DATABASE_URL fehlt – siehe die .env.example der App');
  return url;
}

/**
 * Plant eine Reise für den Wishlist-Eintrag eines Testbenutzers.
 *
 * @param connectionString - Datenbank der App (`DATABASE_URL`)
 * @param trip - E-Mail des Benutzers, Titel des Wishlist-Eintrags, Zeitraum (`JJJJ-MM-TT`)
 *   und optional Notizen
 */
export async function insertTrip(
  connectionString: string,
  trip: { email: string; title: string; startDate: string; endDate: string; notes?: string },
): Promise<void> {
  const client = new pg.Client({ connectionString });
  await client.connect();
  try {
    const { rowCount } = await client.query(
      `INSERT INTO trips (user_id, wishlist_id, start_date, end_date, notes)
       SELECT w.user_id, w.id, $3, $4, $5
       FROM wishlist w JOIN users u ON u.id = w.user_id
       WHERE u.email = $1 AND w.title = $2`,
      [trip.email, trip.title, trip.startDate, trip.endDate, trip.notes ?? null],
    );
    if (rowCount !== 1) throw new Error(`Wishlist-Eintrag „${trip.title}“ nicht gefunden`);
  } finally {
    await client.end();
  }
}
