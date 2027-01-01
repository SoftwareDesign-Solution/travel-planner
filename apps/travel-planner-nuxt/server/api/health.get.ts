/**
 * GET /api/health – meldet, ob die Anwendung ihre Datenbank erreicht.
 *
 * @workshop nuxt
 * @exercise nuxt/31.1 Travel Planner mit Docker Compose bereitstellen\Zustand der Anwendung melden
 */

/* Imports */
import { sql } from 'drizzle-orm';
import { defineHandler, setResponseStatus } from 'nuxt/server';

import { db } from '../utils/db';

/* Handler */
export default defineHandler(async (event) => {
  try {
    await db.execute(sql`SELECT 1`);
    return { status: 'ok' };
  } catch (error) {
    console.error(error);
    setResponseStatus(event, 503);
    return { status: 'error' };
  }
});
