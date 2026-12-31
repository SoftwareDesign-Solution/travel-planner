/**
 * NotFoundState – Hinweis, wenn eine Seite oder ein Eintrag nicht existiert.
 *
 * @remarks
 * Für unbekannte URLs (Catch-all-Route) und für Einträge, die die API mit 404
 * beantwortet, z. B. ein Reiseziel mit unbekanntem Slug. Bietet immer einen Weg
 * zurück zum Katalog.
 *
 * Next.js: eingesetzt in den `not-found.tsx` der Seiten (`notFound()` im Server
 * Component), `next/link` statt React Router.
 */

/* Imports */
import Link from 'next/link';

/* Props */
export interface NotFoundStateProps {
  /** Überschrift, z. B. „Reiseziel nicht gefunden“. */
  title: string;
  /** Optionaler Erklärtext. */
  description?: string;
}

/* Component */
export function NotFoundState({ title, description }: NotFoundStateProps) {
  /* Render */
  return (
    <section className="rounded-xl border border-line bg-white p-10 text-center">
      <p className="font-mono text-[13px] text-ink-mute">404</p>
      <h1 className="mt-2 font-display text-3xl text-ink">{title}</h1>

      {description && <p className="mt-2 text-[15px] text-ink-soft">{description}</p>}

      <Link href="/destinations" className="btn-primary mt-6 inline-block">
        Zu allen Reisezielen
      </Link>
    </section>
  );
}
