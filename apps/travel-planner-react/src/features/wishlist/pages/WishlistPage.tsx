/**
 * WishlistPage – persönliche Wishlist unter `/wishlist` (nur mit Anmeldung).
 *
 * Ausgangsstand für die Aufgabe: zeigt nur einen Platzhalter.
 */

/* Imports */
import { useAppSelector } from '@/app/store';
import { selectCurrentUser } from '@/features/auth';

/* Component */
export function WishlistPage() {
  const user = useAppSelector(selectCurrentUser);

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

      <p>Hier sollten die Ziele aus der Wunschliste mit Hilfe von KI angezeigt werden.</p>
    </section>
  );
}
