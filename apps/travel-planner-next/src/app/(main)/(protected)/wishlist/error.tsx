/**
 * Fehlerzustand der Wishlist.
 *
 * @remarks
 * Wie bei der Katalog-Übersicht: „Erneut versuchen“ holt die Daten mit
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
interface WishlistErrorProps {
  /** Der aufgetretene Fehler; `digest` verweist auf den Eintrag im Server-Log. */
  error: Error & { digest?: string };
  /** Rendert den Abschnitt neu. */
  reset: () => void;
}

/* Component */
export default function WishlistError({ reset }: WishlistErrorProps) {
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
        title="Wishlist konnte nicht geladen werden"
        message="Bitte versuche es in einem Moment noch einmal."
        onRetry={handleRetry}
      />
    </section>
  );
}
