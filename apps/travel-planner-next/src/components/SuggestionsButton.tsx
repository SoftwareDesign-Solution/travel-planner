/**
 * SuggestionsButton – „✦ KI-Vorschläge“ im Header mit dem Seitenpanel dazu.
 *
 * @remarks
 * Steht im Header und damit im Layout, das beim Seitenwechsel erhalten bleibt.
 * Der Hook {@link useSuggestions} läuft deshalb immer mit, auch wenn der Button auf
 * anderen Seiten nichts anzeigt: Zurück auf der Wishlist sind die letzten Ergebnisse
 * noch da.
 */

'use client';

/* Imports */
import { usePathname } from 'next/navigation';
import { useState } from 'react';

import { useSuggestions } from '@/hooks/useSuggestions';

import { SuggestionsPanel } from './SuggestionsPanel';

/* Component */
export function SuggestionsButton() {
  /* Hooks */
  const isWishlistPage = usePathname() === '/wishlist';
  const suggestions = useSuggestions();

  /* State */
  const [isOpen, setIsOpen] = useState(false);

  // Seite verlassen (z. B. Zurück-Taste): Panel schließen, damit es bei der Rückkehr nicht aufspringt
  if (!isWishlistPage && isOpen) setIsOpen(false);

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
      <SuggestionsPanel open={isOpen} onClose={() => setIsOpen(false)} suggestions={suggestions} />
    </>
  );
}
