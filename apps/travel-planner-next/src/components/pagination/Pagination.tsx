/**
 * Pagination – Seitennavigation aus Links.
 *
 * @remarks
 * Server Component: Jede Seite ist ein `<Link>` mit eigener Adresse. Neuladen zeigt
 * deshalb dieselbe Seite, und die Zurück-Taste des Browsers führt zur vorherigen.
 * `hrefFor` behält Filter und Seitengröße.
 *
 * Unter `sm` erscheint die kompakte Variante mit „Zurück“ und „Weiter“. Bei nur
 * einer Seite rendert die Komponente nichts.
 *
 * Nuxt-App zum Vergleich: `UPagination` aus Nuxt UI.
 *
 * @workshop next
 * @exercise next/21 Filterung der Wishlist mit einem KI-Agenten auf den Server verlagern
 */

/* Imports */
import type { ReactNode } from 'react';

import Link from 'next/link';

import type { SearchParamsRecord } from '@/utils/destination-filter-params';

import { ELLIPSIS, pageRange } from '@/utils/page-range';
import { hrefFor } from '@/utils/pagination-params';

import { LinkPending } from './LinkPending';
import { RESULTS_ID } from './ResultInfo';

/* Constants */

const BUTTON = 'flex size-9 items-center justify-center rounded-lg border font-mono text-[13px]';
const BUTTON_DEFAULT = `${BUTTON} border-field bg-white text-ink`;
const BUTTON_CURRENT = `${BUTTON} border-coral bg-coral font-semibold text-white`;

/* Props */
export interface PaginationProps {
  /** Aktuelle Seite, ab 1. */
  page: number;
  /** Anzahl der Seiten. */
  pageCount: number;
  /** Aktuelle Suchparameter; bleiben in allen Links erhalten. */
  params: SearchParamsRecord;
  /** Sortierung als Text, z. B. „Name“. */
  sortLabel: string;
}

interface PageLinkProps {
  href: string;
  /** Name für Screenreader, z. B. „Seite 3“. */
  label: string;
  className: string;
  current?: boolean;
  /** Am Anfang bzw. Ende: Text statt Link. */
  disabled?: boolean;
  children: ReactNode;
}

/* Component */

/** Link auf eine Seite; deaktiviert ein `<span>` ohne Ziel. */
function PageLink({ href, label, className, current, disabled, children }: PageLinkProps) {
  if (disabled) {
    return (
      <span role="link" aria-disabled="true" aria-label={label} className={`${className} opacity-50`}>
        {children}
      </span>
    );
  }

  return (
    <Link
      href={`${href}#${RESULTS_ID}`}
      aria-label={label}
      aria-current={current ? 'page' : undefined}
      className={`${className} focus-ring ${current ? '' : 'hover:border-ink-mute'}`}
    >
      {children}
      <LinkPending />
    </Link>
  );
}

export function Pagination({ page, pageCount, params, sortLabel }: PaginationProps) {
  if (pageCount <= 1) return null;

  /* Derived Values */
  const href = (target: number) => hrefFor(params, target);
  const isFirst = page === 1;
  const isLast = page === pageCount;

  /* Render */
  return (
    <nav aria-label="Seitennavigation" className="mt-6 border-t border-line pt-4">
      {/* Kompakt für schmale Bildschirme */}
      <div className="flex items-center justify-between gap-3 sm:hidden">
        <PageLink href={href(page - 1)} label="Vorherige Seite" disabled={isFirst} className="btn-ghost">
          ‹ Zurück
        </PageLink>
        <p className="font-mono text-[13px] text-ink-soft">
          Seite {page} von {pageCount}
        </p>
        <PageLink href={href(page + 1)} label="Nächste Seite" disabled={isLast} className="btn-ghost">
          Weiter ›
        </PageLink>
      </div>

      {/* Ab sm: alle Steuerelemente */}
      <div className="hidden items-center justify-between gap-4 sm:flex">
        <p className="font-mono text-[13px] text-ink-soft">
          Seite {page} von {pageCount} · sortiert nach {sortLabel}
        </p>
        <ul className="flex gap-1.5">
          <li>
            <PageLink href={href(1)} label="Erste Seite" disabled={isFirst} className={BUTTON_DEFAULT}>
              «
            </PageLink>
          </li>
          <li>
            <PageLink
              href={href(page - 1)}
              label="Vorherige Seite"
              disabled={isFirst}
              className={BUTTON_DEFAULT}
            >
              ‹
            </PageLink>
          </li>
          {pageRange(page, pageCount).map((item, index) =>
            item === ELLIPSIS ? (
              // Höchstens zwei Auslassungen, die Position ist eindeutig
              <li
                key={`ellipsis-${index}`}
                aria-hidden="true"
                className="flex size-9 items-center justify-center font-mono text-[13px] text-ink-soft"
              >
                {ELLIPSIS}
              </li>
            ) : (
              <li key={item}>
                <PageLink
                  href={href(item)}
                  label={`Seite ${item}`}
                  current={item === page}
                  className={item === page ? BUTTON_CURRENT : BUTTON_DEFAULT}
                >
                  {item}
                </PageLink>
              </li>
            ),
          )}
          <li>
            <PageLink
              href={href(page + 1)}
              label="Nächste Seite"
              disabled={isLast}
              className={BUTTON_DEFAULT}
            >
              ›
            </PageLink>
          </li>
          <li>
            <PageLink
              href={href(pageCount)}
              label="Letzte Seite"
              disabled={isLast}
              className={BUTTON_DEFAULT}
            >
              »
            </PageLink>
          </li>
        </ul>
      </div>
    </nav>
  );
}
