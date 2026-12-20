/**
 * Fehlerzustand der Katalog-Übersicht.
 *
 * @remarks
 * Fängt Fehler beim Laden der Seite ab, z. B. wenn die Datenbank nicht
 * erreichbar ist. Muss eine Client-Komponente sein (Error Boundary).
 *
 * „Erneut versuchen“: `reset()` allein rendert den Abschnitt nur neu, holt die
 * Daten auf dem Server aber nicht neu. Deshalb zusätzlich `router.refresh()`,
 * beides in einer Transition, damit die alte Ansicht bis zum Ergebnis stehen
 * bleibt (React: Thunk erneut auslösen).
 *
 * Die technische Meldung (`error.message`) wird nicht angezeigt: In der
 * Produktion ersetzt Next.js sie ohnehin durch einen allgemeinen Text, und
 * Details aus der Datenbank gehören nicht in die Oberfläche. Für die Fehlersuche
 * steht `error.digest` im Server-Log.
 */

'use client';

/* Imports */
import { useRouter } from 'next/navigation';
import { startTransition } from 'react';

import { ErrorState } from '@/components/ErrorState';

/* Props */
interface DestinationsErrorProps {
  /** Der aufgetretene Fehler; `digest` verweist auf den Eintrag im Server-Log. */
  error: Error & { digest?: string };
  /** Rendert den Abschnitt neu. */
  reset: () => void;
}

/* Component */
export default function DestinationsError({ reset }: DestinationsErrorProps) {
  /* Hooks (Router) */
  const router = useRouter();

  /* Functions / Event Handlers */
  function handleRetry() {
    startTransition(() => {
      router.refresh();
      reset();
    });
  }

  /* Render */
  return (
    <section className="page-container py-10">
      <ErrorState
        title="Reiseziele konnten nicht geladen werden"
        message="Bitte versuche es in einem Moment noch einmal."
        onRetry={handleRetry}
      />
    </section>
  );
}
