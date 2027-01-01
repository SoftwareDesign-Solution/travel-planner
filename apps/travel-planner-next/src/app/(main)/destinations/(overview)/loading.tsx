/**
 * Ladezustand der Katalog-Übersicht.
 *
 * @remarks
 * Next.js legt automatisch ein `<Suspense>` mit dieser Datei als Fallback um
 * die Seite. Der Header aus `(main)/layout.tsx` bleibt dabei stehen (React:
 * `status === 'loading'` im Slice und `LoadingState` in der Seite).
 *
 * @workshop next
 * @exercise next/04.1 Ladezustände und Fehlerseiten implementieren\Ladezustand der Katalogseite
 */

/* Imports */
import { LoadingState } from '@/components/ui/LoadingState';

/* Component */
export default function DestinationsLoading() {
  /* Render */
  return (
    <section className="page-container py-10">
      <LoadingState message="Reiseziele werden geladen …" />
    </section>
  );
}
