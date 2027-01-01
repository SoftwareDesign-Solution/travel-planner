/**
 * GlobalError – letzte Fehlergrenze, wenn das Root Layout selbst fehlschlägt.
 *
 * @remarks
 * Ersetzt im Fehlerfall das Root Layout und braucht deshalb eigene `<html>`- und
 * `<body>`-Elemente. Styles, Schriften und `metadata` des Root Layouts fehlen:
 * Die globalen Styles werden hier selbst importiert, der Titel steht als
 * `<title>` im Markup. Fehler in Seiten fangen die `error.tsx` der Abschnitte ab;
 * diese Datei greift nur, wenn darüber etwas schiefgeht.
 *
 * Nur im Produktionsbetrieb sichtbar; in der Entwicklung zeigt Next.js die
 * Fehler-Overlay an.
 *
 * @workshop next
 * @exercise next/04.5 Ladezustände und Fehlerseiten implementieren\Globale Fehlerseiten
 */

'use client';

/* Imports */
// error: unknown, reset und retry; seit Next.js 16.3
import type { ErrorInfo } from 'next/error';

import { ErrorState } from '@/components/ui/ErrorState';

import './globals.css';

/* Component */
export default function GlobalError({ retry }: ErrorInfo) {
  /* Render */
  return (
    <html lang="de">
      <body>
        <title>Fehler · Travel Planner</title>
        <main className="page-container py-16">
          <ErrorState
            title="Der Travel Planner ist momentan nicht verfügbar"
            message="Bitte versuche es in einem Moment noch einmal."
            onRetry={retry}
          />
        </main>
      </body>
    </html>
  );
}
