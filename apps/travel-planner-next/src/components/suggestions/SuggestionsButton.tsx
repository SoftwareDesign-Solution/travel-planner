/**
 * SuggestionsButton – „✦ KI-Vorschläge“ im Header mit dem Seitenpanel dazu.
 *
 * @remarks
 * Steht im Header und damit im Layout, das beim Seitenwechsel erhalten bleibt.
 * Der Button ist auf jeder Seite zu sehen, und der Hook {@link useSuggestions} behält die
 * letzten Ergebnisse auch nach einem Seitenwechsel.
 *
 * Ohne Anmeldung führt der Klick zum Login und danach zurück auf dieselbe Seite, wie bei
 * {@link AddToWishlistButton}. Die API prüft die Sitzung trotzdem selbst.
 *
 * „Prüfen & hinzufügen“ öffnet {@link AddWishlistEntryDialog} über dem Panel. Der Dialog
 * steht hier **neben** dem Panel und nicht darin: React leitet Ereignisse auch durch
 * Portale an die Eltern weiter, Escape im Formular würde sonst beide schließen.
 *
 * @workshop next
 * @exercise next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

'use client';

/* Imports */
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';

import type { NewSuggestion } from '@/schemas/suggestion.schema';

import { useSuggestions } from '@/hooks/useSuggestions';
import { toSuggestionFormInput } from '@/utils/suggestion-item';

import { AddWishlistEntryDialog } from '../wishlist/AddWishlistEntryDialog';
import { SuggestionsPanel } from './SuggestionsPanel';

/* Props */
export interface SuggestionsButtonProps {
  /** Benutzer ist angemeldet; sonst führt der Klick zum Login. */
  isAuthenticated: boolean;
}

/* Component */
export function SuggestionsButton({ isAuthenticated }: SuggestionsButtonProps) {
  /* Hooks */
  const router = useRouter();
  const pathname = usePathname();
  // Vorher nur auf der Wishlist-Seite
  // const isWishlistPage = pathname === '/wishlist';
  const suggestions = useSuggestions();

  /* State */
  /** Seite, auf der das Panel geöffnet wurde; `null`, wenn es geschlossen ist. */
  const [openPathname, setOpenPathname] = useState<string | null>(null);
  /** Neues Ziel, das gerade im Formular geprüft wird. */
  const [reviewed, setReviewed] = useState<NewSuggestion | null>(null);

  // Seite verlassen (z. B. Zurück-Taste): Panel schließen, damit es bei der Rückkehr nicht aufspringt
  if (openPathname !== null && openPathname !== pathname) {
    setOpenPathname(null);
    setReviewed(null);
  }

  /* Functions / Event Handlers */
  function handleOpen() {
    if (!isAuthenticated) {
      // Filter in der Adresse mitnehmen
      const from = `${pathname}${window.location.search}`;
      router.push(`/login?redirect=${encodeURIComponent(from)}`);
      return;
    }

    setOpenPathname(pathname);
    void suggestions.loadInfo();
  }

  /* Render */
  // if (!isWishlistPage) return null;

  return (
    <>
      <button type="button" onClick={handleOpen} className="btn-ghost cursor-pointer">
        <span aria-hidden="true">✦ </span>KI-Vorschläge
      </button>
      <SuggestionsPanel
        open={openPathname !== null}
        onClose={() => setOpenPathname(null)}
        suggestions={suggestions}
        onReview={setReviewed}
      />
      <AddWishlistEntryDialog
        open={reviewed !== null}
        onClose={() => setReviewed(null)}
        defaultValues={reviewed ? toSuggestionFormInput(reviewed) : undefined}
        extras={reviewed ? { slug: reviewed.slug, details: reviewed.details } : undefined}
        hint="Die Angaben der KI sind Schätzungen. Bitte prüfe sie und ergänze, was fehlt."
        submitLabel="Ziel speichern"
        onSuccess={() => reviewed && suggestions.markAsAdded(reviewed)}
      />
    </>
  );
}
