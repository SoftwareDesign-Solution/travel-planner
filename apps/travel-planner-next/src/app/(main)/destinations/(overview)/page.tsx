/**
 * Katalog-Übersicht `/destinations` – alle Reiseziele.
 *
 * @remarks
 * Server Component: liest den Katalog direkt über den Destination-Service.
 * Laden und Fehler übernehmen `loading.tsx` und `error.tsx` dieses Ordners; den
 * Leerzustand entscheidet die Seite selbst, weil er kein Fehler ist.
 *
 * `dynamic = 'force-dynamic'`: Die Seite wird bei jeder Anfrage auf dem Server
 * gerendert. Ohne diese Angabe würde Next.js sie beim Build einmalig erzeugen –
 * dafür bräuchte schon `next build` eine erreichbare Datenbank, und neue
 * Reiseziele erschienen erst nach dem nächsten Build.
 */

/* Imports */
import type { Metadata } from 'next';

import { DestinationCard } from '@/components/DestinationCard';
import { EmptyState } from '@/components/EmptyState';
import { getDestinations } from '@/services/destination.service';

/* Route Segment Config */
export const dynamic = 'force-dynamic';

/* Metadata */
export const metadata: Metadata = {
  title: 'Ziele entdecken',
};

/* Component */
export default async function DestinationsPage() {
  /* Daten */
  const destinations = await getDestinations();

  /* Render */
  return (
    <section className="page-container py-10">
      <h1 className="mb-8 font-display text-4xl">Ziele entdecken</h1>

      {/* Leerer Katalog: lokal mit pnpm next:db:seed befüllen */}
      {destinations.length === 0 ? (
        <EmptyState
          title="Noch keine Reiseziele"
          description="Sobald Reiseziele im Katalog stehen, erscheinen sie hier."
        />
      ) : (
        // Raster direkt in der Seite: Laden und Fehler übernehmen loading.tsx und error.tsx,
        // eine eigene DestinationList wie in React lohnt sich erst mit der Wishlist (Phase 9)
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {destinations.map((destination, index) => (
            <li key={destination.id} className="grid">
              <DestinationCard
                destination={destination}
                href={`/destinations/${destination.slug}`}
                // Erste Reihe sofort laden, der Rest beim Scrollen
                eager={index < 3}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
