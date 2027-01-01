/**
 * Health-Endpunkt – meldet, ob die Anwendung läuft und die Datenbank erreicht.
 *
 * @workshop next
 * @exercise next/30.1 Travel Planner mit Docker Compose bereitstellen\Zustand der Anwendung melden
 */

/* Imports */
import { sql } from 'drizzle-orm';
import { connection } from 'next/server';

import { db } from '@/db/drizzle/client';

export async function GET(): Promise<Response> {
  // Bei jeder Anfrage prüfen, nie zwischenspeichern
  await connection();
  try {
    await db.execute(sql`SELECT 1`);
    return Response.json({ status: 'ok' });
  } catch (error) {
    console.error(error);
    return Response.json({ status: 'error' }, { status: 503 });
  }
}
