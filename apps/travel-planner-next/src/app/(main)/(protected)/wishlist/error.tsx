/**
 * Fehlerzustand der Wishlist.
 *
 * @remarks
 * Wie bei der Katalog-Übersicht: „Erneut versuchen“ lädt den Abschnitt mit
 * `retry()` neu vom Server. Die technische Meldung bleibt im Server-Log
 * (`error.digest`). Fehler beim Entfernen zeigt die Karte selbst an.
 *
 * @workshop next
 * @exercise next/10.3 CRUD-Funktionen für die Wishlist implementieren\Wishlist-Seite und Merken-Button
 */

'use client';

/* Imports */
// error: unknown, reset und retry; seit Next.js 16.3
import type { ErrorInfo } from 'next/error';

import { ErrorState } from '@/components/ui/ErrorState';

/* Component */
export default function WishlistError({ retry }: ErrorInfo) {
  // Vor Next.js 16.3: router.refresh() und reset() in einer Transition
  // (siehe destinations/(overview)/error.tsx)

  /* Render */
  return (
    <section className="page-container py-10">
      <ErrorState
        title="Wishlist konnte nicht geladen werden"
        message="Bitte versuche es in einem Moment noch einmal."
        onRetry={retry}
      />
    </section>
  );
}
