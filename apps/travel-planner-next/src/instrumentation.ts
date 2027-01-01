/**
 * Instrumentation – schreibt jeden Fehler auf dem Server als eine Zeile JSON in das Log.
 *
 * @workshop next
 * @exercise next/31.2 Produktionsumgebungen mit Playwright überprüfen\Fehler protokollieren
 */

/* Imports */
import type { Instrumentation } from 'next';

export const onRequestError: Instrumentation.onRequestError = (error, request, context) => {
  const digest = error instanceof Error && 'digest' in error ? error.digest : undefined;
  console.error(
    JSON.stringify({
      level: 'error',
      time: new Date().toISOString(),
      method: request.method,
      route: context.routePath,
      type: context.routeType,
      digest,
    }),
  );
};
