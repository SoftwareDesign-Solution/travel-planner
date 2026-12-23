/**
 * Fehlerzustand der Seite „Meine Reisen“.
 *
 * @remarks
 * Wie bei der Wishlist: „Erneut versuchen“ holt die Daten mit
 * `router.refresh()` neu und setzt den Abschnitt mit `reset()` zurück, beides
 * in einer Transition. Die technische Meldung bleibt im Server-Log
 * (`error.digest`). Fehler beim Entfernen zeigt die Karte selbst an.
 */

'use client';

/* Imports */
import { useRouter } from 'next/navigation';
import { startTransition } from 'react';

import { ErrorState } from '@/components/ErrorState';

/* Props */
interface TripsErrorProps {
  /** Der aufgetretene Fehler; `digest` verweist auf den Eintrag im Server-Log. */
  error: Error & { digest?: string };
  /** Rendert den Abschnitt neu. */
  reset: () => void;
}

/* Component */
export default function TripsError({ reset }: TripsErrorProps) {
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
        title="Reisen konnten nicht geladen werden"
        message="Bitte versuche es in einem Moment noch einmal."
        onRetry={handleRetry}
      />
    </section>
  );
}
