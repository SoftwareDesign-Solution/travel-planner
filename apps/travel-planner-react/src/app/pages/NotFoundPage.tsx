/**
 * NotFoundPage – Seite für unbekannte URLs (Catch-all-Route `*`).
 */

/* Imports */
import { useLocation } from 'react-router';

import { NotFoundState } from '@/components/NotFoundState';

/* Component */
export function NotFoundPage() {
  /* Hooks (Store, Router, Formulare, Custom Hooks) */
  const { pathname } = useLocation();

  /* Render */
  return (
    <section className="page-container py-10">
      <NotFoundState
        title="Seite nicht gefunden"
        description={`Unter „${pathname}“ gibt es keine Seite.`}
      />
    </section>
  );
}
