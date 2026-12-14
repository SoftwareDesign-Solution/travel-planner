/**
 * EmptyState – Hinweis, wenn Daten geladen wurden, aber nichts anzuzeigen ist.
 *
 * @remarks
 * Für leere Ergebnisse (z. B. keine Treffer für die Filter) oder eine leere
 * Wishlist. Über `action` kann ein Button oder Link ergänzt werden.
 */

/* Imports */
import type { ReactNode } from 'react';

/* Constants */

/* Interfaces / Types */

/* Props */
export interface EmptyStateProps {
  /** Überschrift, z. B. „Deine Wishlist ist noch leer“. */
  title: string;
  /** Optionaler Erklärtext. */
  description?: string;
  /** Optionale Aktion, z. B. Link zum Katalog. */
  action?: ReactNode;
}

/* Component */
export function EmptyState({ title, description, action }: EmptyStateProps) {
  /* Hooks (Store, Router, Formulare, Custom Hooks) */

  /* State */

  /* Derived Values */

  /* Functions / Event Handlers */

  /* Effects */

  /* Render */
  return (
    <section className="rounded-xl border border-line bg-white p-8 text-center">
      <h2 className="font-display text-2xl text-ink">{title}</h2>

      {description && (
        <p className="mt-2 text-[15px] text-ink-soft">{description}</p>
      )}

      {action && <div className="mt-5">{action}</div>}
    </section>
  );
}
