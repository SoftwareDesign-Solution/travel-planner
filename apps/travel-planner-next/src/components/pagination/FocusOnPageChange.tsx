/**
 * FocusOnPageChange – setzt nach dem Blättern den Fokus auf die Ergebniszeile.
 *
 * @remarks
 * Next.js scrollt bei einem Link mit `#ergebnisse` zum Ziel, lässt den Fokus aber
 * auf dem angeklickten Link. Der steht unter dem Raster und verschwindet auf der
 * letzten Seite sogar („Nächste Seite“ ist dann kein Link mehr).
 *
 * Rendert nichts; so bleibt die Ergebniszeile eine Server Component.
 *
 * @workshop next
 * @exercise next/21 Filterung der Wishlist mit einem KI-Agenten auf den Server verlagern
 */

'use client';

/* Imports */
import { useEffect, useRef } from 'react';

/* Props */
export interface FocusOnPageChangeProps {
  /** ID des Elements, das den Fokus bekommt (braucht `tabIndex={-1}`). */
  targetId: string;
  /** Aktuelle Seite; nur ein Wechsel löst den Fokus aus. */
  page: number;
}

/* Component */
export function FocusOnPageChange({ targetId, page }: FocusOnPageChangeProps) {
  const previousPage = useRef(page);

  /* Effects */
  useEffect(() => {
    if (previousPage.current === page) return;
    previousPage.current = page;
    // Nur nach einem Klick in der Pagination, nicht beim Filtern
    if (window.location.hash !== `#${targetId}`) return;
    document.getElementById(targetId)?.focus({ preventScroll: true });
  }, [page, targetId]);

  return null;
}
