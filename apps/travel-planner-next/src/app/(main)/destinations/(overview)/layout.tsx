/**
 * Layout der Katalog-Übersicht `/destinations`.
 *
 * @remarks
 * Die Route Group `(overview)` sorgt dafür, dass `loading.tsx` und `error.tsx`
 * nur für die Übersicht gelten, nicht für die Detailseite `[slug]`. Das Layout
 * selbst gibt die Seite unverändert weiter; hier kann später stehen, was nur die
 * Übersicht braucht (z. B. die Filter).
 */

/* Imports */
import type { ReactNode } from 'react';

/* Component */
export default function OverviewLayout({ children }: { children: ReactNode }) {
  /* Render */
  return children;
}
