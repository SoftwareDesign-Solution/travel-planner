/**
 * Fehlerzustand der Katalog-Übersicht.
 *
 * @remarks
 * Fängt Fehler beim Laden der Seite ab, z. B. wenn die Datenbank nicht
 * erreichbar ist. Muss eine Client-Komponente sein (Error Boundary).
 *
 * „Erneut versuchen“: `retry()` lädt den Abschnitt neu vom Server und rendert
 * ihn neu (seit Next.js 16.3). `reset()` setzt dagegen nur den Fehlerzustand
 * zurück, ohne die Daten neu zu holen.
 *
 * Die technische Meldung (`error.message`) wird nicht angezeigt: In der
 * Produktion ersetzt Next.js sie ohnehin durch einen allgemeinen Text, und
 * Details aus der Datenbank gehören nicht in die Oberfläche. Für die Fehlersuche
 * steht `error.digest` im Server-Log.
 *
 * @workshop next
 * @exercise next/04.2 Ladezustände und Fehlerseiten implementieren\Fehlerseite der Katalogseite
 */

'use client';

/* Imports */
// error: unknown, reset und retry; seit Next.js 16.3
import type { ErrorInfo } from 'next/error';

import { ErrorState } from '@/components/ui/ErrorState';

/* Component */
export default function DestinationsError({ retry }: ErrorInfo) {
  // Vor Next.js 16.3: reset() rendert nur neu, daher zusätzlich router.refresh()
  // const router = useRouter();
  // function handleRetry() {
  //   startTransition(() => {
  //     router.refresh();
  //     reset();
  //   });
  // }

  /* Render */
  return (
    <section className="page-container py-10">
      <ErrorState
        title="Reiseziele konnten nicht geladen werden"
        message="Bitte versuche es in einem Moment noch einmal."
        onRetry={retry}
      />
    </section>
  );
}
