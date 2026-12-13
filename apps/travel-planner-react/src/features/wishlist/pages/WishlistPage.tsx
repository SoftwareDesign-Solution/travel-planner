/**
 * WishlistPage – persönliche Wishlist unter `/wishlist` (nur mit Anmeldung).
 *
 * @remarks
 * Platzhalter, damit die geschützte Route schon funktioniert. Laden, Anzeigen
 * und Bearbeiten der Einträge folgen in Phase 9.
 */

/* Imports */
import { Link } from 'react-router';

import { useAppSelector } from '@/app/store';
import { EmptyState } from '@/components/EmptyState';
import { selectCurrentUser } from '@/features/auth';

/* Component */
export function WishlistPage() {
  /* Hooks (Store, Router, Formulare, Custom Hooks) */
  const user = useAppSelector(selectCurrentUser);

  /* Render */
  return (
    <section className="page-container py-10">
      <header className="mb-8">
        <h1 className="font-display text-4xl">Meine Wishlist</h1>
        {user && (
          <p className="mt-2 text-[15px] text-ink-soft">
            Hallo {user.firstName}, hier sammelst du deine Reiseziele.
          </p>
        )}
      </header>

      <EmptyState
        title="Deine Wishlist ist noch leer"
        description="Merke dir Reiseziele aus dem Katalog, um sie hier zu sammeln."
        action={
          <Link to="/destinations" className="btn-primary inline-block">
            Ziele entdecken
          </Link>
        }
      />
    </section>
  );
}
