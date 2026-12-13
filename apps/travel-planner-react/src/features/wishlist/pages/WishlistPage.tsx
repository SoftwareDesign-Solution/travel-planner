/**
 * WishlistPage – persönliche Wishlist unter `/wishlist` (nur mit Anmeldung).
 *
 * @remarks
 * Zeigt die gemerkten Reiseziele des angemeldeten Benutzers mit Lade-, Fehler-
 * und Leerzustand. Basics: Laden per `useEffect`/`useState` mit dem
 * Wishlist-Service (auskommentiert). Advanced: Redux Toolkit
 * (`wishlist.slice.ts`) und `DestinationList`.
 */

/* Imports */
// import { useEffect, useState } from 'react';
import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router';

import { useAppDispatch, useAppSelector } from '@/app/store';
// import { EmptyState } from '@/components/EmptyState';
import { selectCurrentUser } from '@/features/auth';
import { DestinationList } from '@/features/destinations';
import type { Wishlist } from '@/schemas/wishlist.schema';

// import { getWishlist } from '../services/wishlist.service';
import {
  fetchWishlist,
  selectWishlistError,
  selectWishlistItems,
  selectWishlistStatus,
} from '../store/wishlist.slice';

/* Component */
export function WishlistPage() {
  /* Hooks (Store, Router, Formulare, Custom Hooks) */
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const user = useAppSelector(selectCurrentUser);
  const items = useAppSelector(selectWishlistItems);
  const status = useAppSelector(selectWishlistStatus);
  const error = useAppSelector(selectWishlistError);

  // /* State */
  // const [items, setItems] = useState<Wishlist[]>([]);
  // const [isLoading, setIsLoading] = useState(true);
  // const [error, setError] = useState<string | null>(null);
  // const [reloadCount, setReloadCount] = useState(0);

  /* Derived Values */
  // „idle“ zählt mit, damit vor dem ersten Abruf kein Leerzustand aufblitzt
  const isLoading = status === 'idle' || status === 'loading';

  /* Functions / Event Handlers */
  // function handleRetry() {
  //   setReloadCount((count) => count + 1);
  // }

  function handleRetry() {
    if (user) void dispatch(fetchWishlist(user.id));
  }

  /** Kopien aus dem Katalog öffnen die Detailseite; eigene Einträge haben keine. */
  function handleOpen(entry: Wishlist) {
    if (entry.destinationId) void navigate(`/destinations/${entry.slug}`);
  }

  /* Effects */
  // useEffect(() => {
  //   if (!user) return;
  //   let ignore = false;
  //   setIsLoading(true);
  //   setError(null);
  //   getWishlist(user.id)
  //     .then((data) => {
  //       if (!ignore) setItems(data);
  //     })
  //     .catch((err: unknown) => {
  //       if (!ignore) setError(err instanceof Error ? err.message : String(err));
  //     })
  //     .finally(() => {
  //       if (!ignore) setIsLoading(false);
  //     });
  //   return () => {
  //     ignore = true;
  //   };
  // }, [user, reloadCount]);

  useEffect(() => {
    // Nur einmal laden; der Katalog hat die Wishlist evtl. schon geladen
    if (user && status === 'idle') {
      void dispatch(fetchWishlist(user.id));
    }
  }, [dispatch, user, status]);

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

      {/* Platzhalter bis zur Wishlist-Phase
      <EmptyState
        title="Deine Wishlist ist noch leer"
        description="Merke dir Reiseziele aus dem Katalog, um sie hier zu sammeln."
        action={
          <Link to="/destinations" className="btn-primary inline-block">
            Ziele entdecken
          </Link>
        }
      />
      */}

      <DestinationList
        destinations={items}
        isLoading={isLoading}
        error={error}
        onRetry={handleRetry}
        onOpen={handleOpen}
        errorTitle="Wishlist konnte nicht geladen werden"
        emptyTitle="Deine Wishlist ist noch leer"
        emptyDescription="Merke dir Reiseziele aus dem Katalog, um sie hier zu sammeln."
        emptyAction={
          <Link to="/destinations" className="btn-primary inline-block">
            Ziele entdecken
          </Link>
        }
      />
    </section>
  );
}
