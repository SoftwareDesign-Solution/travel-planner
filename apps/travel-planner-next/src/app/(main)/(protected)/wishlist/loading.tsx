/**
 * Ladezustand der Wishlist.
 *
 * @remarks
 * Wie bei der Katalog-Übersicht: Next.js legt ein `<Suspense>` mit dieser
 * Datei als Fallback um die Seite, Header und Seitenrahmen bleiben stehen
 * (React: `status === 'loading'` im Wishlist-Slice).
 *
 * @workshop next
 * @exercise next/10.3 CRUD-Funktionen für die Wishlist implementieren\Wishlist-Seite und Merken-Button
 */

/* Imports */
import { LoadingState } from '@/components/ui/LoadingState';

/* Component */
export default function WishlistLoading() {
  /* Render */
  return (
    <section className="page-container py-10">
      <LoadingState message="Wishlist wird geladen …" />
    </section>
  );
}
