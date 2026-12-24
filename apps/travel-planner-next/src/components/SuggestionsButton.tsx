/**
 * SuggestionsButton – „✦ KI-Vorschläge“ im Header mit dem Seitenpanel dazu.
 *
 * @remarks
 * Steht im Header und damit im Layout, das beim Seitenwechsel erhalten bleibt.
 * Der Hook {@link useSuggestions} läuft deshalb immer mit, auch wenn der Button auf
 * anderen Seiten nichts anzeigt: Zurück auf der Wishlist sind die letzten Ergebnisse
 * noch da.
 *
 * „Prüfen & hinzufügen“ öffnet {@link AddWishlistEntryDialog} über dem Panel. Der Dialog
 * steht hier **neben** dem Panel und nicht darin: React leitet Ereignisse auch durch
 * Portale an die Eltern weiter, Escape im Formular würde sonst beide schließen.
 */

'use client';

/* Imports */
import { usePathname } from 'next/navigation';
import { useState } from 'react';

import type { NewSuggestion } from '@/schemas/suggestion.schema';

import { useSuggestions } from '@/hooks/useSuggestions';
import { toSuggestionFormInput } from '@/lib/suggestions/suggestion-item';

import { AddWishlistEntryDialog } from './AddWishlistEntryDialog';
import { SuggestionsPanel } from './SuggestionsPanel';

/* Component */
export function SuggestionsButton() {
  /* Hooks */
  const isWishlistPage = usePathname() === '/wishlist';
  const suggestions = useSuggestions();

  /* State */
  const [isOpen, setIsOpen] = useState(false);
  /** Neues Ziel, das gerade im Formular geprüft wird. */
  const [reviewed, setReviewed] = useState<NewSuggestion | null>(null);

  // Seite verlassen (z. B. Zurück-Taste): Panel schließen, damit es bei der Rückkehr nicht aufspringt
  if (!isWishlistPage && isOpen) {
    setIsOpen(false);
    setReviewed(null);
  }

  /* Functions / Event Handlers */
  function handleOpen() {
    setIsOpen(true);
    void suggestions.loadInfo();
  }

  /* Render */
  if (!isWishlistPage) return null;

  return (
    <>
      <button type="button" onClick={handleOpen} className="btn-ghost cursor-pointer">
        <span aria-hidden="true">✦ </span>KI-Vorschläge
      </button>
      <SuggestionsPanel
        open={isOpen}
        onClose={() => setIsOpen(false)}
        suggestions={suggestions}
        onReview={setReviewed}
      />
      <AddWishlistEntryDialog
        open={reviewed !== null}
        onClose={() => setReviewed(null)}
        defaultValues={reviewed ? toSuggestionFormInput(reviewed) : undefined}
        hint="Die Angaben der KI sind Schätzungen. Bitte prüfe sie und ergänze, was fehlt."
        submitLabel="Ziel speichern"
        onSuccess={() => reviewed && suggestions.markAsAdded(reviewed)}
      />
    </>
  );
}
