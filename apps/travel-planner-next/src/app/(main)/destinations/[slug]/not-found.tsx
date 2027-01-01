/**
 * Unbekanntes Reiseziel – angezeigt, wenn die Seite `notFound()` aufruft.
 *
 * @remarks
 * Aufgerufen aus `DestinationDetail` innerhalb von `<Suspense>`: Die Seite wird
 * dann schon gestreamt, der HTTP-Status bleibt 200 (der Inhalt ist trotzdem
 * diese Seite). Der Slug steht hier nicht zur Verfügung (`not-found.tsx`
 * bekommt keine Props), deshalb ein allgemeiner Text (React: „Zu „<slug>“ gibt
 * es kein Reiseziel“).
 *
 * @workshop next
 * @exercise next/04.3 Ladezustände und Fehlerseiten implementieren\Seite für unbekannte Reiseziele
 */

/* Imports */
import { NotFoundState } from '@/components/ui/NotFoundState';

/* Component */
export default function DestinationNotFound() {
  /* Render */
  return (
    <section className="page-container py-10">
      <NotFoundState
        title="Reiseziel nicht gefunden"
        description="Zu dieser Adresse gibt es kein Reiseziel. Vielleicht hat sich die Adresse geändert."
      />
    </section>
  );
}
