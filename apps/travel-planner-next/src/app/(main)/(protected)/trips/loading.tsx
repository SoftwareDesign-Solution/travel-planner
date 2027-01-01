/**
 * Ladezustand der Seite „Meine Reisen“.
 *
 * @remarks
 * Wie bei der Wishlist: Next.js legt ein `<Suspense>` mit dieser Datei als
 * Fallback um die Seite, Header und Seitenrahmen bleiben stehen.
 *
 * @workshop next
 * @exercise next/17.2 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Reisen planen und anzeigen
 */

/* Imports */
import { LoadingState } from '@/components/ui/LoadingState';

/* Component */
export default function TripsLoading() {
  /* Render */
  return (
    <section className="page-container py-10">
      <LoadingState message="Reisen werden geladen …" />
    </section>
  );
}
