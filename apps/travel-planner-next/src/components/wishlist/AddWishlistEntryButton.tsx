/**
 * AddWishlistEntryButton – „+ Ziel hinzufügen“ im Header mit dem zugehörigen Dialog.
 *
 * @remarks
 * Kleine Client-Komponente, damit der Header eine Server Component bleiben
 * kann: Nur der Zustand „Dialog offen“ braucht den Browser (React: `useState`
 * direkt im `AppHeader`).
 */

'use client';

/* Imports */
import { useState } from 'react';

import { AddWishlistEntryDialog } from './AddWishlistEntryDialog';

/* Component */
export function AddWishlistEntryButton() {
  /* State */
  const [isOpen, setIsOpen] = useState(false);

  /* Render */
  return (
    <>
      <button type="button" onClick={() => setIsOpen(true)} className="btn-primary cursor-pointer">
        + Ziel hinzufügen
      </button>
      <AddWishlistEntryDialog open={isOpen} onClose={() => setIsOpen(false)} />
    </>
  );
}
