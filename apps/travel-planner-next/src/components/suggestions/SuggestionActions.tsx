/**
 * SuggestionActions – Aktionszeile eines Vorschlags.
 *
 * @remarks
 * - Katalogziel: „+ Zur Wishlist“ speichert sofort über dieselbe Server Action wie im
 *   Katalog (`addDestinationToWishlist`).
 * - Neues Ziel: „Prüfen & hinzufügen“ öffnet nur das Formular. Angaben der KI
 *   landen nie ungeprüft in der Wishlist.
 *
 * Nach dem Übernehmen zeigt die Zeile „✓ In deiner Wishlist“, das Panel bleibt offen.
 *
 * @workshop next
 * @exercise next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

'use client';

/* Imports */
import { useState, useTransition } from 'react';

import { addDestinationToWishlist } from '@/actions/wishlist.actions';
import { isExistingHit, type SuggestionItem } from '@/utils/suggestion-item';

import { AddToWishlistAction } from '../wishlist/AddToWishlistAction';

/* Props */
export interface SuggestionActionsProps {
  /** Vorschlag, zu dem die Aktionen gehören. */
  item: SuggestionItem;
  /** Vorschlag steht schon in der Wishlist. */
  added: boolean;
  /** Wird nach dem Speichern eines Katalogziels aufgerufen. */
  onAdded: () => void;
  /** Öffnet das Formular für ein neues Ziel. */
  onReview: () => void;
  /** Blendet die Karte aus. */
  onHide: () => void;
}

/* Component */
export function SuggestionActions({
  item,
  added,
  onAdded,
  onReview,
  onHide,
}: SuggestionActionsProps) {
  /* Hooks */
  const [isPending, startTransition] = useTransition();

  /* State */
  const [error, setError] = useState<string | null>(null);

  /* Derived Values */
  const title = isExistingHit(item) ? item.destination.title : item.title;

  /* Functions / Event Handlers */
  function handleAdd() {
    if (!isExistingHit(item)) {
      onReview();
      return;
    }
    const { id } = item.destination;
    setError(null);
    startTransition(async () => {
      const result = await addDestinationToWishlist(id);
      if (result.error) setError(result.error);
      else onAdded();
    });
  }

  /* Render */
  return (
    <div>
      <div className="flex gap-2">
        <div className="flex-1">
          {isExistingHit(item) || added ? (
            <AddToWishlistAction
              added={added}
              pending={isPending}
              title={title}
              onAdd={handleAdd}
            />
          ) : (
            <button
              type="button"
              onClick={handleAdd}
              aria-label={`${title} prüfen und hinzufügen`}
              className="btn-primary w-full cursor-pointer py-3"
            >
              Prüfen & hinzufügen
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={onHide}
          aria-label={`${title} ausblenden`}
          className="btn-ghost shrink-0 cursor-pointer"
        >
          Ausblenden
        </button>
      </div>
      {error && (
        <p role="alert" className="error-msg">
          <span aria-hidden="true">!</span> {error}
        </p>
      )}
    </div>
  );
}
