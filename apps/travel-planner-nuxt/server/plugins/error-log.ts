/**
 * Fehlerprotokoll – schreibt jeden Serverfehler als eine Zeile JSON.
 *
 * @remarks
 * Ohne Kopfzeilen (Sitzungs-Cookie), ohne Suchparameter und ohne Body: Sie können
 * persönliche Daten enthalten. Auch die Meldung von Drizzle nennt die Parameter der Abfrage,
 * deshalb steht im Protokoll die eigentliche Ursache, z. B. `connect ECONNREFUSED`.
 *
 * @workshop nuxt
 * @exercise nuxt/32.2 Produktionsumgebungen mit Playwright überprüfen\Fehler protokollieren
 */

/* Functions */

/** Innerste Ursache eines Fehlers; ohne `cause` der Fehler selbst. */
function rootCause(error: Error): Error {
  return error.cause instanceof Error ? rootCause(error.cause) : error;
}

/* Plugin */
export default defineNitroPlugin((nitroApp) => {
  nitroApp.hooks.hook('error', (error, { event }) => {
    const status = 'statusCode' in error ? Number(error.statusCode) : 500;
    // 404, 401 und andere erwartete Antworten sind kein Ausfall
    if (status < 500) return;

    console.error(
      JSON.stringify({
        level: 'error',
        time: new Date().toISOString(),
        method: event?.method,
        path: event?.path.split('?')[0],
        status,
        message: rootCause(error).message,
      }),
    );
  });
});
