/**
 * AddToWishlistButton – „Zur Wishlist“ auf einer Katalogkarte, verbunden mit der Server Action.
 *
 * @remarks
 * Client-Komponente um die reine Darstellung {@link AddToWishlistAction}:
 * - Angemeldet ruft der Klick `addDestinationToWishlist` auf. `useTransition`
 *   liefert `isPending` für „Wird gemerkt …“; ob das Ziel gemerkt ist, kommt
 *   nach dem Neurendern der Seite als Prop `added` vom Server.
 * - Gäste landen auf dem Login und kommen danach mit denselben Filtern zurück
 *   (React: `redirectToLogin` mit `state.from`).
 *
 * Ein Fehler erscheint direkt unter dem Button (React: `FormError` über der Liste).
 *
 * @workshop next
 * @exercise next/10.3 CRUD-Funktionen für die Wishlist implementieren\Wishlist-Seite und Merken-Button
 */

'use client';

/* Imports */
/** @exercise-begin next/15.2 Benutzerbezogene Navigation erstellen\Navigation anpassen */
/** @solution-start */
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
/** @solution-end */
/** @exercise-end */
import { useState, useTransition } from 'react';

import { addDestinationToWishlist } from '@/actions/wishlist.actions';

import { AddToWishlistAction } from './AddToWishlistAction';

/* Props */
export interface AddToWishlistButtonProps {
  /** ID des Reiseziels. */
  destinationId: number;
  /** Name des Reiseziels für den Screenreader. */
  title: string;
  /** Reiseziel ist schon in der Wishlist. */
  added: boolean;
  /** @exercise-begin next/15.2 Benutzerbezogene Navigation erstellen\Navigation anpassen */
  /** @solution-start */
  /** Benutzer ist angemeldet; sonst führt der Klick zum Login. */
  isAuthenticated: boolean;
  /** @solution-end */
  /** @exercise-end */
}

/* Component */
export function AddToWishlistButton({
  destinationId,
  title,
  added,
  /** @exercise-begin next/15.2 Benutzerbezogene Navigation erstellen\Navigation anpassen */
  /** @solution-start */
  isAuthenticated,
  /** @solution-end */
  /** @exercise-end */
}: AddToWishlistButtonProps) {
  /* Hooks */
  /** @exercise-begin next/15.2 Benutzerbezogene Navigation erstellen\Navigation anpassen */
  /** @solution-start */
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  /** @solution-end */
  /** @exercise-end */
  const [isPending, startTransition] = useTransition();

  /* State */
  const [error, setError] = useState<string | null>(null);

  /* Functions / Event Handlers */
  function handleAdd() {
    /** @exercise-begin next/15.2 Benutzerbezogene Navigation erstellen\Navigation anpassen */
    /** @solution-start */
    if (!isAuthenticated) {
      // Gäste zum Login schicken; danach geht es mit denselben Filtern hierher zurück
      const query = searchParams.toString();
      const from = query ? `${pathname}?${query}` : pathname;
      router.push(`/login?redirect=${encodeURIComponent(from)}`);
      return;
    }

    /** @solution-end */
    /** @exercise-end */
    setError(null);
    startTransition(async () => {
      const result = await addDestinationToWishlist(destinationId);
      if (result.error) setError(result.error);
    });
  }

  /* Render */
  return (
    <div>
      <AddToWishlistAction added={added} pending={isPending} title={title} onAdd={handleAdd} />
      {error && (
        <p role="alert" className="error-msg">
          <span aria-hidden="true">!</span> {error}
        </p>
      )}
    </div>
  );
}
